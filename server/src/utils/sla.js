const { SLA_HOURS, OPEN_STATUSES } = require('../config/constants');

/** Deadline for a request raised at `from` with the given priority. */
function computeDueAt(priority, from = new Date()) {
  const hours = SLA_HOURS[priority] ?? SLA_HOURS.medium;
  return new Date(new Date(from).getTime() + hours * 60 * 60 * 1000);
}

/** True when an open request is past its deadline at time `now`. */
function isOverdue(request, now = new Date()) {
  if (!OPEN_STATUSES.includes(request.status)) return false;
  return new Date(request.dueAt).getTime() < new Date(now).getTime();
}

module.exports = { computeDueAt, isOverdue };
