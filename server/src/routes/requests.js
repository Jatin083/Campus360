const router = require('express').Router();
const { body, query } = require('express-validator');
const ServiceRequest = require('../models/ServiceRequest');
const Department = require('../models/Department');
const User = require('../models/User');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { protect, authorize } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { CATEGORIES, PRIORITIES, STATUSES, OPEN_STATUSES } = require('../config/constants');
const { computeDueAt } = require('../utils/sla');
const { checkTransition, isAssignee, isRaiser } = require('../utils/workflow');
const { saveImages } = require('../services/storage');
const { notify } = require('../services/notify');

const POPULATE = [
  { path: 'raisedBy', select: 'name email role' },
  { path: 'assignedTo', select: 'name email' },
  { path: 'department', select: 'name' },
  { path: 'history.by', select: 'name role' },
];

const STATUS_LABEL = {
  raised: 'Raised',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

router.use(protect);

/** Builds a filter from ?status=&category=&priority=&q=&overdue= */
function listFilter(q) {
  const filter = {};
  if (q.status) filter.status = { $in: String(q.status).split(',') };
  if (q.category) filter.category = q.category;
  if (q.priority) filter.priority = q.priority;
  if (q.department) filter.department = q.department;
  if (q.overdue === 'true') filter.overdue = true;
  if (q.flagged === 'true') filter['rating.flagged'] = true;
  if (q.q) filter.title = { $regex: String(q.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  return filter;
}

const listValidators = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('category').optional().isIn(CATEGORIES),
  query('priority').optional().isIn(PRIORITIES),
];

async function paginate(filter, req, res) {
  // Express 5 rebuilds req.query on each access, so parse numbers here.
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const sort = req.query.sort === 'priority' ? { priorityRank: -1, dueAt: 1 } : { createdAt: -1 };
  const [items, total] = await Promise.all([
    ServiceRequest.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).populate(POPULATE.slice(0, 3)),
    ServiceRequest.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

// POST /api/requests - raise a request (student, faculty)
router.post(
  '/',
  authorize('student', 'faculty'),
  upload.array('images', 3),
  [
    body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 }),
    body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 2000 }),
    body('category').isIn(CATEGORIES).withMessage('Please choose a valid category'),
    body('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority'),
    body('location').trim().notEmpty().withMessage('Location is required'),
  ],
  validate,
  async (req, res) => {
    const { title, description, category, priority = 'medium', location } = req.body;

    // Auto-route: each category maps to a department.
    const department = await Department.findOne({ categories: category });
    const images = await saveImages(req.files, 'campus360/requests');
    const now = new Date();

    const request = await ServiceRequest.create({
      title,
      description,
      category,
      priority,
      location,
      images,
      raisedBy: req.user._id,
      department: department?._id,
      dueAt: computeDueAt(priority, now),
      history: [{ status: 'raised', note: 'Request raised', by: req.user._id, at: now }],
    });

    const admins = await User.find({ role: 'admin', active: true }).select('_id');
    await notify(admins, {
      title: 'New service request',
      message: `${req.user.name} raised "${title}" (${priority} priority).`,
      link: `/requests/${request._id}`,
    });

    res.status(201).json(await request.populate(POPULATE));
  }
);

// GET /api/requests/my - requests I raised
router.get('/my', listValidators, validate, (req, res) =>
  paginate({ ...listFilter(req.query), raisedBy: req.user._id }, req, res)
);

// GET /api/requests/assigned - requests assigned to me (service team)
router.get('/assigned', authorize('staff'), listValidators, validate, (req, res) =>
  paginate({ ...listFilter(req.query), assignedTo: req.user._id }, req, res)
);

// GET /api/requests - all requests (admin), or my department's (staff)
router.get('/', authorize('admin', 'staff'), listValidators, validate, (req, res) => {
  const filter = listFilter(req.query);
  if (req.user.role === 'staff') filter.department = req.user.department;
  return paginate(filter, req, res);
});

// GET /api/requests/:id
router.get('/:id', async (req, res) => {
  const request = await ServiceRequest.findById(req.params.id).populate(POPULATE);
  if (!request) throw new HttpError(404, 'Request not found');

  const u = req.user;
  const allowed =
    u.role === 'admin' ||
    isRaiser(request, u) ||
    isAssignee(request, u) ||
    (u.role === 'staff' && String(request.department?._id) === String(u.department));
  if (!allowed) throw new HttpError(403, 'You cannot view this request');

  res.json(request);
});

// PATCH /api/requests/:id/assign - admin routes to department + staff
router.patch(
  '/:id/assign',
  authorize('admin'),
  [
    body('department').isMongoId().withMessage('Choose a department'),
    body('assignedTo').isMongoId().withMessage('Choose a staff member'),
    body('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority'),
    body('note').optional().trim(),
  ],
  validate,
  async (req, res) => {
    const request = await ServiceRequest.findById(req.params.id);
    if (!request) throw new HttpError(404, 'Request not found');
    if (!['raised', 'assigned'].includes(request.status)) {
      throw new HttpError(400, 'Only new or assigned requests can be (re)assigned');
    }

    const [department, staff] = await Promise.all([
      Department.findById(req.body.department),
      User.findOne({ _id: req.body.assignedTo, role: 'staff', active: true }),
    ]);
    if (!department) throw new HttpError(400, 'Department not found');
    if (!staff) throw new HttpError(400, 'Staff member not found');
    if (String(staff.department) !== String(department._id)) {
      throw new HttpError(400, 'That staff member does not belong to this department');
    }

    const reassigned = request.status === 'assigned';
    const previous = reassigned && String(request.assignedTo) !== String(staff._id) ? request.assignedTo : null;
    // The admin may correct the priority; the deadline moves with it, counted from when it was raised.
    if (req.body.priority && req.body.priority !== request.priority) {
      request.priority = req.body.priority;
      request.dueAt = computeDueAt(request.priority, request.createdAt);
      request.overdue = false;
      request.escalated = false;
    }
    request.department = department._id;
    request.assignedTo = staff._id;
    request.status = 'assigned';
    request.assignedAt = new Date();
    request.history.push({
      status: 'assigned',
      note: req.body.note || `${reassigned ? 'Reassigned' : 'Assigned'} to ${staff.name} (${department.name})`,
      by: req.user._id,
    });
    await request.save();

    if (previous) {
      await notify([previous], {
        title: 'Request reassigned',
        message: `"${request.title}" was moved to ${staff.name}. You no longer need to work on it.`,
        link: `/requests/${request._id}`,
      });
    }
    await notify([staff], {
      title: 'Request assigned to you',
      message: `"${request.title}" at ${request.location} (${request.priority} priority) is now yours.`,
      link: `/requests/${request._id}`,
      email: true,
    });
    await notify([request.raisedBy], {
      title: 'Your request was assigned',
      message: `"${request.title}" has been assigned to ${department.name}.`,
      link: `/requests/${request._id}`,
      email: true,
    });

    res.json(await request.populate(POPULATE));
  }
);

// PATCH /api/requests/:id/status - move through the workflow
router.patch(
  '/:id/status',
  [
    body('status').isIn(STATUSES).withMessage('Invalid status'),
    body('note').optional().trim().isLength({ max: 1000 }),
    body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be 1 to 5').toInt(),
    body('comment').optional().trim().isLength({ max: 500 }),
  ],
  validate,
  async (req, res) => {
    const request = await ServiceRequest.findById(req.params.id);
    if (!request) throw new HttpError(404, 'Request not found');

    const { status: to, note, rating, comment } = req.body;
    const error = checkTransition({ request, user: req.user, to, note });
    if (error) throw new HttpError(error.status, error.msg);

    const now = new Date();
    const from = request.status;
    request.status = to;

    if (to === 'resolved') {
      request.resolutionNote = note;
      request.resolvedAt = now;
    }
    if (to === 'closed') {
      request.closedAt = now;
      if (rating) {
        request.rating = { stars: rating, comment, at: now, flagged: rating <= 2, reviewed: false };
      }
    }
    if (from === 'resolved' && to === 'in_progress') {
      // Reopened: clear resolution so the SLA timer keeps counting.
      request.resolvedAt = undefined;
    }

    const withdrawn = from === 'raised' && to === 'closed';
    const defaultNote = {
      in_progress: from === 'resolved' ? 'Reopened - issue not fixed' : 'Work started',
      resolved: 'Marked as resolved',
      closed: withdrawn ? 'Withdrawn by the person who raised it' : 'Confirmed fixed and closed',
    }[to];
    if (withdrawn) request.rating = undefined;
    request.history.push({ status: to, note: note || defaultNote, by: req.user._id, at: now });
    await request.save();

    // Who hears about it
    if (req.user.role === 'staff') {
      await notify([request.raisedBy], {
        title: `Request ${STATUS_LABEL[to]}`,
        message: `"${request.title}" is now ${STATUS_LABEL[to]}.${note ? ` Note: ${note}` : ''}`,
        link: `/requests/${request._id}`,
        email: true,
      });
    } else if (!withdrawn) {
      await notify([request.assignedTo], {
        title: to === 'closed' ? 'Request closed' : 'Request reopened',
        message:
          to === 'closed'
            ? `"${request.title}" was confirmed fixed${rating ? ` and rated ${rating}/5` : ''}.`
            : `"${request.title}" was reopened by the student.${note ? ` Note: ${note}` : ''}`,
        link: `/requests/${request._id}`,
        email: to !== 'closed',
      });
    }

    res.json(await request.populate(POPULATE));
  }
);

// PATCH /api/requests/:id/rating/review - admin marks a flagged rating as reviewed
router.patch('/:id/rating/review', authorize('admin'), async (req, res) => {
  const request = await ServiceRequest.findById(req.params.id);
  if (!request || !request.rating?.stars) throw new HttpError(404, 'Rated request not found');
  request.rating.reviewed = true;
  await request.save();
  res.json(await request.populate(POPULATE));
});

// GET /api/requests/stats/summary - small counts for dashboards
router.get('/stats/summary', async (req, res) => {
  const u = req.user;
  let match = { raisedBy: u._id };
  if (u.role === 'staff') match = { assignedTo: u._id };
  if (u.role === 'admin') match = {};

  const rows = await ServiceRequest.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => (byStatus[r._id] = r.count));
  const overdue = await ServiceRequest.countDocuments({ ...match, overdue: true, status: { $in: OPEN_STATUSES } });
  res.json({ byStatus, open: OPEN_STATUSES.reduce((n, s) => n + byStatus[s], 0), overdue });
});

module.exports = router;
