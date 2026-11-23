const router = require('express').Router();
const { body } = require('express-validator');
const Facility = require('../models/Facility');
const Booking = require('../models/Booking');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { FACILITY_TYPES } = require('../config/constants');
const { isValidTime } = require('../utils/overlap');

router.use(protect);

const facilityRules = (optional = false) => {
  const f = (chain) => (optional ? chain.optional() : chain);
  return [
    f(body('name').trim().notEmpty().withMessage('Name is required')),
    f(body('type').isIn(FACILITY_TYPES).withMessage('Invalid facility type')),
    f(body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1').toInt()),
    f(body('location').trim().notEmpty().withMessage('Location is required')),
    body('description').optional().trim(),
    body('openTime').optional().custom(isValidTime).withMessage('Open time must be HH:MM'),
    body('closeTime').optional().custom(isValidTime).withMessage('Close time must be HH:MM'),
    body('active').optional().isBoolean().toBoolean(),
  ];
};

// GET /api/facilities?type=lab
router.get('/', async (req, res) => {
  const filter = req.user.role === 'admin' && req.query.all === 'true' ? {} : { active: true };
  if (req.query.type) filter.type = req.query.type;
  res.json(await Facility.find(filter).sort({ type: 1, name: 1 }));
});

// GET /api/facilities/:id/schedule?date=YYYY-MM-DD - confirmed bookings that day
router.get('/:id/schedule', async (req, res) => {
  const facility = await Facility.findById(req.params.id);
  if (!facility) throw new HttpError(404, 'Facility not found');
  const date = req.query.date;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new HttpError(400, 'date must be YYYY-MM-DD');
  const bookings = await Booking.find({ facility: facility._id, date, status: 'confirmed' })
    .sort({ start: 1 })
    .populate('bookedBy', 'name role');
  res.json({ facility, date, bookings });
});

function assertHours(openTime, closeTime) {
  if (openTime && closeTime && openTime >= closeTime) throw new HttpError(400, 'Closing time must be after opening time');
}

router.post('/', authorize('admin'), facilityRules(), validate, async (req, res) => {
  assertHours(req.body.openTime, req.body.closeTime);
  res.status(201).json(await Facility.create(req.body));
});

router.patch('/:id', authorize('admin'), facilityRules(true), validate, async (req, res) => {
  const current = await Facility.findById(req.params.id);
  if (!current) throw new HttpError(404, 'Facility not found');
  assertHours(req.body.openTime ?? current.openTime, req.body.closeTime ?? current.closeTime);
  const facility = await Facility.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!facility) throw new HttpError(404, 'Facility not found');
  res.json(facility);
});

// Soft delete so old bookings keep their facility.
router.delete('/:id', authorize('admin'), async (req, res) => {
  const facility = await Facility.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
  if (!facility) throw new HttpError(404, 'Facility not found');
  res.json(facility);
});

module.exports = router;
