const router = require('express').Router();
const { body } = require('express-validator');
const Notice = require('../models/Notice');
const User = require('../models/User');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { ROLES } = require('../config/constants');
const { notify } = require('../services/notify');

router.use(protect);

/** Mongo filter for notices visible to this user (empty audience list = everyone). */
function visibleTo(user) {
  const now = new Date();
  const anyOrMatch = (field, value) => ({
    $or: [{ [field]: { $size: 0 } }, ...(value !== undefined && value !== null ? [{ [field]: value }] : [])],
  });
  return {
    $and: [
      { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] },
      anyOrMatch('audience.roles', user.role),
      anyOrMatch('audience.departments', user.department),
      anyOrMatch('audience.years', user.year),
    ],
  };
}

const noticeRules = (partial = false) => [
  (partial ? body('title').optional() : body('title')).trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }),
  (partial ? body('body').optional() : body('body')).trim().notEmpty().withMessage('Body is required').isLength({ max: 5000 }),
  body('kind').optional().isIn(['notice', 'event']),
  body('eventDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid event date'),
  body('expiresAt').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid expiry date'),
  body('pinned').optional().isBoolean().toBoolean(),
  body('audience.roles').optional().isArray(),
  body('audience.roles.*').optional().isIn(ROLES),
  body('audience.departments').optional().isArray(),
  body('audience.departments.*').optional().isMongoId(),
  body('audience.years').optional().isArray(),
  body('audience.years.*').optional().isInt({ min: 1, max: 5 }).toInt(),
];

function cleanAudience(audience = {}) {
  return {
    roles: audience.roles || [],
    departments: audience.departments || [],
    years: (audience.years || []).map(Number),
  };
}

// GET /api/notices - notices I can see; ?mine=true for notices I posted
router.get('/', async (req, res) => {
  const filter = req.query.mine === 'true' ? { postedBy: req.user._id } : req.user.role === 'admin' && req.query.all === 'true' ? {} : visibleTo(req.user);
  if (req.query.kind) filter.kind = req.query.kind;
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 30);
  const notices = await Notice.find(filter)
    .sort({ pinned: -1, createdAt: -1 })
    .limit(limit)
    .populate('postedBy', 'name role')
    .populate('audience.departments', 'name');
  res.json(notices);
});

// POST /api/notices (faculty, admin)
router.post('/', authorize('faculty', 'admin'), noticeRules(), validate, async (req, res) => {
  const { title, body: text, kind, eventDate, expiresAt, pinned, audience } = req.body;
  const notice = await Notice.create({
    title,
    body: text,
    kind,
    eventDate: eventDate || undefined,
    expiresAt: expiresAt || undefined,
    // Only admins can pin.
    pinned: req.user.role === 'admin' ? Boolean(pinned) : false,
    audience: cleanAudience(audience),
    postedBy: req.user._id,
  });

  // Notify the target audience in-app.
  const a = notice.audience;
  const userFilter = { active: true, _id: { $ne: req.user._id } };
  if (a.roles.length) userFilter.role = { $in: a.roles };
  if (a.departments.length) userFilter.department = { $in: a.departments };
  if (a.years.length) userFilter.year = { $in: a.years };
  const audienceUsers = await User.find(userFilter).select('_id').limit(5000);
  await notify(audienceUsers, {
    title: kind === 'event' ? 'New event' : 'New notice',
    message: title,
    link: '/notices',
  });

  res.status(201).json(await notice.populate('postedBy', 'name role'));
});

async function loadOwned(req) {
  const notice = await Notice.findById(req.params.id);
  if (!notice) throw new HttpError(404, 'Notice not found');
  if (req.user.role !== 'admin' && String(notice.postedBy) !== String(req.user._id)) {
    throw new HttpError(403, 'You can only change notices you posted');
  }
  return notice;
}

router.patch('/:id', authorize('faculty', 'admin'), noticeRules(true), validate, async (req, res) => {
  const notice = await loadOwned(req);
  const { title, body: text, kind, eventDate, expiresAt, pinned, audience } = req.body;
  if (title !== undefined) notice.title = title;
  if (text !== undefined) notice.body = text;
  if (kind !== undefined) notice.kind = kind;
  if (eventDate !== undefined) notice.eventDate = eventDate || undefined;
  if (expiresAt !== undefined) notice.expiresAt = expiresAt || undefined;
  if (pinned !== undefined && req.user.role === 'admin') notice.pinned = Boolean(pinned);
  if (audience !== undefined) notice.audience = cleanAudience(audience);
  await notice.save();
  res.json(await notice.populate('postedBy', 'name role'));
});

router.delete('/:id', authorize('faculty', 'admin'), async (req, res) => {
  const notice = await loadOwned(req);
  await notice.deleteOne();
  res.json({ msg: 'Notice deleted' });
});

module.exports = router;
