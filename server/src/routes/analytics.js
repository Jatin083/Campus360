const router = require('express').Router();
const ServiceRequest = require('../models/ServiceRequest');
const Booking = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');
const { OPEN_STATUSES, STATUSES, CATEGORIES } = require('../config/constants');

router.use(protect, authorize('admin'));

const HOUR = 60 * 60 * 1000;

// GET /api/analytics/overview?days=30
router.get('/overview', async (req, res) => {
  const days = Math.min(365, Math.max(7, parseInt(req.query.days, 10) || 30));
  const since = new Date(Date.now() - days * 24 * HOUR);
  const inRange = { createdAt: { $gte: since } };

  const [statusRows, resolution, breaches, ratingRows, categoryRows, deptLoad, weekly, bookingsCount, flagged] = await Promise.all([
    // Live open count split by status (all time, not just range)
    ServiceRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),

    // Average hours from raised to resolved
    ServiceRequest.aggregate([
      { $match: { ...inRange, resolvedAt: { $ne: null } } },
      { $group: { _id: null, avgMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } }, n: { $sum: 1 } } },
    ]),

    // SLA breaches: open and overdue now, plus resolved after the deadline in range
    Promise.all([
      ServiceRequest.countDocuments({ status: { $in: OPEN_STATUSES }, overdue: true }),
      ServiceRequest.countDocuments({ ...inRange, resolvedAt: { $ne: null }, $expr: { $gt: ['$resolvedAt', '$dueAt'] } }),
    ]),

    // Average rating per department
    ServiceRequest.aggregate([
      { $match: { 'rating.stars': { $gte: 1 } } },
      { $group: { _id: '$department', avg: { $avg: '$rating.stars' }, count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dep' } },
      { $project: { _id: 0, department: { $ifNull: [{ $arrayElemAt: ['$dep.name', 0] }, 'Unassigned'] }, avg: { $round: ['$avg', 2] }, count: 1 } },
      { $sort: { avg: -1 } },
    ]),

    // Requests by category in range
    ServiceRequest.aggregate([{ $match: inRange }, { $group: { _id: '$category', count: { $sum: 1 } } }]),

    // Department load: open requests per department, split by priority
    ServiceRequest.aggregate([
      { $match: { status: { $in: OPEN_STATUSES } } },
      { $group: { _id: { dep: '$department', p: '$priority' }, count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id.dep', foreignField: '_id', as: 'dep' } },
      { $project: { _id: 0, department: { $ifNull: [{ $arrayElemAt: ['$dep.name', 0] }, 'Unassigned'] }, priority: '$_id.p', count: 1 } },
    ]),

    // Weekly trend: raised vs resolved per ISO week, last 8 weeks
    Promise.all([
      ServiceRequest.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 56 * 24 * HOUR) } } },
        { $group: { _id: { $dateTrunc: { date: '$createdAt', unit: 'week' } }, count: { $sum: 1 } } },
      ]),
      ServiceRequest.aggregate([
        { $match: { resolvedAt: { $gte: new Date(Date.now() - 56 * 24 * HOUR) } } },
        { $group: { _id: { $dateTrunc: { date: '$resolvedAt', unit: 'week' } }, count: { $sum: 1 } } },
      ]),
    ]),

    Booking.countDocuments({ ...inRange, status: 'confirmed' }),

    ServiceRequest.find({ 'rating.flagged': true, 'rating.reviewed': false })
      .sort({ 'rating.at': -1 })
      .limit(10)
      .select('title rating department assignedTo')
      .populate('department', 'name')
      .populate('assignedTo', 'name'),
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  statusRows.forEach((r) => (byStatus[r._id] = r.count));

  const byCategory = CATEGORIES.map((c) => ({ category: c, count: categoryRows.find((r) => r._id === c)?.count || 0 }));

  // Pivot department load to { department, high, medium, low }
  const loadMap = {};
  deptLoad.forEach(({ department, priority, count }) => {
    loadMap[department] = loadMap[department] || { department, high: 0, medium: 0, low: 0 };
    loadMap[department][priority] = count;
  });

  // Fill the last 8 weeks so the chart has no gaps
  const [raisedW, resolvedW] = weekly;
  const weekKey = (d) => new Date(d).toISOString().slice(0, 10);
  const raisedMap = Object.fromEntries(raisedW.map((r) => [weekKey(r._id), r.count]));
  const resolvedMap = Object.fromEntries(resolvedW.map((r) => [weekKey(r._id), r.count]));
  const trend = [];
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay()); // Sunday, matches $dateTrunc week default
  for (let i = 7; i >= 0; i -= 1) {
    const d = new Date(start.getTime() - i * 7 * 24 * HOUR);
    const k = weekKey(d);
    trend.push({ week: k.slice(5), raised: raisedMap[k] || 0, resolved: resolvedMap[k] || 0 });
  }

  const allRatings = ratingRows.reduce((acc, r) => ({ sum: acc.sum + r.avg * r.count, n: acc.n + r.count }), { sum: 0, n: 0 });

  res.json({
    rangeDays: days,
    kpis: {
      open: OPEN_STATUSES.reduce((n, s) => n + byStatus[s], 0),
      avgResolutionHours: resolution[0] ? Math.round((resolution[0].avgMs / HOUR) * 10) / 10 : null,
      resolvedCount: resolution[0]?.n || 0,
      slaBreachesOpen: breaches[0],
      slaBreachesResolvedLate: breaches[1],
      avgRating: allRatings.n ? Math.round((allRatings.sum / allRatings.n) * 100) / 100 : null,
      ratingsCount: allRatings.n,
      bookings: bookingsCount,
    },
    byStatus,
    byCategory,
    departmentLoad: Object.values(loadMap),
    ratingsByDepartment: ratingRows,
    weeklyTrend: trend,
    flagged,
  });
});

module.exports = router;
