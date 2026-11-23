// Shared constants for the whole API.

const ROLES = ['student', 'faculty', 'staff', 'admin'];

const CATEGORIES = ['hostel', 'it', 'electrical', 'plumbing', 'maintenance', 'mess', 'other'];

const PRIORITIES = ['low', 'medium', 'high'];

const STATUSES = ['raised', 'assigned', 'in_progress', 'resolved', 'closed'];

// Statuses that still count as "open" work.
const OPEN_STATUSES = ['raised', 'assigned', 'in_progress'];

// SLA: hours allowed to resolve a request, by priority.
const SLA_HOURS = { high: 24, medium: 72, low: 168 };

const FACILITY_TYPES = ['lab', 'seminar_hall', 'court', 'auditorium', 'meeting_room'];

module.exports = {
  ROLES,
  CATEGORIES,
  PRIORITIES,
  STATUSES,
  OPEN_STATUSES,
  SLA_HOURS,
  FACILITY_TYPES,
};
