const cron = require('node-cron');
const ServiceRequest = require('../models/ServiceRequest');
const Department = require('../models/Department');
const User = require('../models/User');
const { OPEN_STATUSES } = require('../config/constants');
const { notify } = require('../services/notify');

/**
 * Finds open requests past their deadline and marks them overdue.
 * High priority: escalated to the department head (email) and admins.
 * Medium / low: flagged on the admin dashboard and admins are emailed.
 */
async function checkSla(now = new Date()) {
  const overdue = await ServiceRequest.find({
    status: { $in: OPEN_STATUSES },
    overdue: false,
    dueAt: { $lt: now },
  });
  if (!overdue.length) return 0;

  const admins = await User.find({ role: 'admin', active: true }).select('_id');

  for (const request of overdue) {
    request.overdue = true;
    let recipients = [...admins];

    if (request.priority === 'high') {
      request.escalated = true;
      const dep = request.department ? await Department.findById(request.department).select('head') : null;
      if (dep?.head) recipients.push(dep.head);
    }
    await request.save();

    await notify(recipients, {
      title: request.escalated ? 'Overdue request escalated' : 'Request overdue',
      message: `"${request.title}" (${request.priority} priority) passed its deadline of ${request.dueAt.toLocaleString()}.`,
      link: `/requests/${request._id}`,
      inApp: true,
      email: true,
    });
  }
  console.log(`[sla] marked ${overdue.length} request(s) overdue`);
  return overdue.length;
}

/** Runs every hour, on the hour, and once at startup. */
function startSlaJob() {
  checkSla().catch((e) => console.error('[sla] error', e));
  return cron.schedule('0 * * * *', () => checkSla().catch((e) => console.error('[sla] error', e)));
}

module.exports = { checkSla, startSlaJob };
