const router = require('express').Router();
const { body } = require('express-validator');
const User = require('../models/User');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { ROLES } = require('../config/constants');
const { notify } = require('../services/notify');

router.use(protect);

// GET /api/users/staff?department=<id> - staff list for the assign dialog (admin)
router.get('/staff', authorize('admin'), async (req, res) => {
  const filter = { role: 'staff', active: true };
  if (req.query.department) filter.department = req.query.department;
  res.json(await User.find(filter).sort({ name: 1 }).populate('department', 'name'));
});

router.use(authorize('admin'));

// GET /api/users?role=&q=&page=
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.pending === 'true') filter.pendingApproval = true;
  if (req.query.department) filter.department = req.query.department;
  if (req.query.q) {
    const rx = { $regex: String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 15;
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('department', 'name'),
    User.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// POST /api/users - admin creates any role (e.g. service staff)
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('A valid email is required').trim().toLowerCase(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(ROLES).withMessage('Invalid role'),
    body('department').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid department'),
    body('year').optional({ values: 'falsy' }).isInt({ min: 1, max: 5 }),
  ],
  validate,
  async (req, res) => {
    const { name, email, password, role, department, year, phone } = req.body;
    if (role === 'staff' && !department) throw new HttpError(400, 'Service staff must belong to a department');
    const user = await User.create({ name, email, password, role, department: department || undefined, year: year || undefined, phone });
    res.status(201).json(await user.populate('department', 'name'));
  }
);

// PATCH /api/users/:id - change role, department, active
router.patch(
  '/:id',
  [
    body('role').optional().isIn(ROLES),
    body('department').optional({ values: 'null' }),
    body('active').optional().isBoolean().toBoolean(),
    body('name').optional().trim().notEmpty(),
    body('year').optional({ values: 'falsy' }).isInt({ min: 1, max: 5 }),
  ],
  validate,
  async (req, res) => {
    if (String(req.params.id) === String(req.user._id) && (req.body.role && req.body.role !== 'admin' || req.body.active === false)) {
      throw new HttpError(400, 'You cannot demote or disable your own account');
    }
    const user = await User.findById(req.params.id);
    if (!user) throw new HttpError(404, 'User not found');
    ['name', 'role', 'active', 'year', 'phone'].forEach((k) => {
      if (req.body[k] !== undefined) user[k] = req.body[k] === '' ? undefined : req.body[k];
    });
    if (req.body.department !== undefined) user.department = req.body.department || undefined;
    const approving = user.pendingApproval && req.body.active === true;
    if (approving) user.pendingApproval = false;
    if (user.role === 'staff' && !user.department) throw new HttpError(400, 'Service staff must belong to a department');
    await user.save();
    if (approving) {
      await notify([user], { title: 'Account approved', message: 'Your Campus360 faculty account is approved. You can log in now.', link: '/', email: true });
    }
    res.json(await user.populate('department', 'name'));
  }
);

module.exports = router;
