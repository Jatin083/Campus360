const router = require('express').Router();
const { body } = require('express-validator');
const User = require('../models/User');
const Department = require('../models/Department');
const validate = require('../middleware/validate');
const { protect, signToken } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');
const HttpError = require('../utils/httpError');
const { notify } = require('../services/notify');

// Slow down password guessing. Only failed logins count, so a whole class sharing one
// college IP can sign in to the demo accounts again and again: 30 failures per 15 minutes.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { msg: 'Too many failed attempts. Wait 15 minutes and try again' },
});

// Sign-up spam: 20 new accounts per hour per address.
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { msg: 'Too many sign-ups from this network. Try again in an hour' },
});

async function withDepartment(user) {
  await user.populate('department', 'name type');
  return user;
}

// POST /api/auth/register - self sign-up is open to students and faculty only.
router.post(
  '/register',
  registerLimiter,
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('A valid email is required').trim().toLowerCase(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['student', 'faculty']).withMessage('You can sign up as a student or faculty member'),
    body('department').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid department'),
    body('year').optional({ values: 'falsy' }).isInt({ min: 1, max: 5 }).withMessage('Year must be 1 to 5'),
  ],
  validate,
  async (req, res) => {
    const { name, email, password, role = 'student', department, year, phone } = req.body;
    if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists');
    if (department && !(await Department.exists({ _id: department }))) throw new HttpError(400, 'Department not found');

    // Faculty can post notices to the whole campus, so an admin approves them first.
    const needsApproval = role === 'faculty';
    const user = await User.create({
      name,
      email,
      password,
      role,
      department: department || undefined,
      year: role === 'student' && year ? year : undefined,
      phone,
      active: !needsApproval,
      pendingApproval: needsApproval,
    });

    if (needsApproval) {
      const admins = await User.find({ role: 'admin', active: true }).select('_id');
      await notify(admins, {
        title: 'Faculty account to approve',
        message: `${name} (${email}) signed up as faculty.`,
        link: '/admin/users?pending=true',
        email: true,
      });
      return res.status(201).json({ pending: true, msg: 'Account created. An admin will approve it, then you can log in' });
    }
    res.status(201).json({ token: signToken(user), user: await withDepartment(user) });
  }
);

// POST /api/auth/login
router.post(
  '/login',
  loginLimiter,
  [body('email').isEmail().withMessage('A valid email is required').trim().toLowerCase(), body('password').notEmpty().withMessage('Password is required')],
  validate,
  async (req, res) => {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    if (!user || !(await user.matchPassword(req.body.password))) {
      throw new HttpError(401, 'Incorrect email or password');
    }
    if (user.pendingApproval) throw new HttpError(403, 'Your account is waiting for admin approval');
    if (!user.active) throw new HttpError(403, 'Your account has been disabled');
    res.json({ token: signToken(user), user: await withDepartment(user) });
  }
);

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: await withDepartment(req.user) });
});

// PATCH /api/auth/me - update own profile
router.patch(
  '/me',
  protect,
  [body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'), body('phone').optional().trim()],
  validate,
  async (req, res) => {
    const { name, phone } = req.body;
    if (name !== undefined) req.user.name = name;
    if (phone !== undefined) req.user.phone = phone;
    await req.user.save();
    res.json({ user: await withDepartment(req.user) });
  }
);

// PATCH /api/auth/password
router.patch(
  '/password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  validate,
  async (req, res) => {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(req.body.currentPassword))) throw new HttpError(400, 'Current password is incorrect');
    user.password = req.body.newPassword;
    await user.save();
    res.json({ msg: 'Password updated' });
  }
);

module.exports = router;
