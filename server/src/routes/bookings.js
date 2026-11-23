const router = require('express').Router();
const { body } = require('express-validator');
const Booking = require('../models/Booking');
const Facility = require('../models/Facility');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { isValidTime } = require('../utils/overlap');
const { notify } = require('../services/notify');

router.use(protect);

const MAX_DAYS_AHEAD = 60;
const MAX_MINUTES = 4 * 60;
const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

function todayStr(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// POST /api/bookings - book a slot (student, faculty)
router.post(
  '/',
  authorize('student', 'faculty'),
  [
    body('facility').isMongoId().withMessage('Choose a facility'),
    body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
    body('start').custom(isValidTime).withMessage('Start time must be HH:MM'),
    body('end').custom(isValidTime).withMessage('End time must be HH:MM'),
    body('purpose').trim().notEmpty().withMessage('Purpose is required').isLength({ max: 200 }),
  ],
  validate,
  async (req, res) => {
    const { facility: facilityId, date, start, end, purpose } = req.body;

    if (start >= end) throw new HttpError(400, 'End time must be after start time');
    if (date < todayStr()) throw new HttpError(400, 'You cannot book a date in the past');
    if (date > todayStr(MAX_DAYS_AHEAD)) throw new HttpError(400, `Bookings open ${MAX_DAYS_AHEAD} days ahead at most`);
    if (minutes(end) - minutes(start) > MAX_MINUTES) throw new HttpError(400, `One booking can be ${MAX_MINUTES / 60} hours at most`);
    if (date === todayStr() && start < nowTime()) throw new HttpError(400, 'That time has already passed today');

    const facility = await Facility.findOne({ _id: facilityId, active: true });
    if (!facility) throw new HttpError(404, 'Facility not found');
    if (start < facility.openTime || end > facility.closeTime) {
      throw new HttpError(400, `${facility.name} can be booked between ${facility.openTime} and ${facility.closeTime}`);
    }

    // Two slots overlap if one starts before the other ends.
    const clash = await Booking.findOne({
      facility: facility._id,
      date,
      status: 'confirmed',
      start: { $lt: end },
      end: { $gt: start },
    });
    if (clash) throw new HttpError(409, `Slot already booked (${clash.start}-${clash.end})`);

    const booking = await Booking.create({ facility: facility._id, bookedBy: req.user._id, date, start, end, purpose });

    await notify([req.user], {
      title: 'Booking confirmed',
      message: `${facility.name} on ${date}, ${start}-${end}.`,
      link: '/bookings',
    });

    res.status(201).json(await booking.populate('facility', 'name type location'));
  }
);

// GET /api/bookings/my
router.get('/my', async (req, res) => {
  const filter = { bookedBy: req.user._id };
  if (req.query.upcoming === 'true') {
    filter.date = { $gte: todayStr() };
    filter.status = 'confirmed';
  }
  const bookings = await Booking.find(filter).sort({ date: -1, start: 1 }).limit(100).populate('facility', 'name type location');
  res.json(bookings);
});

// GET /api/bookings - all bookings (admin), optional ?date=
router.get('/', authorize('admin'), async (req, res) => {
  const filter = {};
  if (req.query.date) filter.date = req.query.date;
  if (req.query.facility) filter.facility = req.query.facility;
  const bookings = await Booking.find(filter)
    .sort({ date: -1, start: 1 })
    .limit(200)
    .populate('facility', 'name type location')
    .populate('bookedBy', 'name email role');
  res.json(bookings);
});

// PATCH /api/bookings/:id/cancel - owner or admin
router.patch('/:id/cancel', async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('facility', 'name');
  if (!booking) throw new HttpError(404, 'Booking not found');
  const isOwner = String(booking.bookedBy) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw new HttpError(403, 'You can only cancel your own bookings');
  if (booking.status === 'cancelled') throw new HttpError(400, 'Booking is already cancelled');
  if (booking.date < todayStr()) throw new HttpError(400, 'Past bookings cannot be cancelled');

  booking.status = 'cancelled';
  await booking.save();

  if (!isOwner) {
    await notify([booking.bookedBy], {
      title: 'Booking cancelled',
      message: `Your booking of ${booking.facility.name} on ${booking.date} (${booking.start}-${booking.end}) was cancelled by an admin.`,
      link: '/bookings',
      email: true,
    });
  }
  res.json(booking);
});

module.exports = router;
