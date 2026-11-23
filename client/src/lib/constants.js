export const CATEGORIES = {
  hostel: 'Hostel',
  it: 'IT and network',
  electrical: 'Electrical',
  plumbing: 'Plumbing',
  maintenance: 'Maintenance',
  mess: 'Mess and food',
  other: 'Other',
};

export const PRIORITIES = { low: 'Low', medium: 'Medium', high: 'High' };

export const SLA_TEXT = { high: '24 hours', medium: '3 days', low: '7 days' };

export const STATUSES = {
  raised: 'Raised',
  assigned: 'Assigned',
  in_progress: 'In progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

/** Each status has a dot colour (CSS var) and a quiet text role. */
export const STATUS_TONE = {
  raised: 'var(--c-info)',
  assigned: 'var(--c-text-2)',
  in_progress: 'var(--c-warning)',
  resolved: 'var(--c-success)',
  closed: 'var(--c-text-3)',
};

export const PRIORITY_TONE = {
  high: 'var(--c-danger)',
  medium: 'var(--c-warning)',
  low: 'var(--c-text-3)',
};

export const ROLES = { student: 'Student', faculty: 'Faculty', staff: 'Service team', admin: 'Admin' };

export const FACILITY_TYPES = {
  lab: 'Lab',
  seminar_hall: 'Seminar hall',
  court: 'Court',
  auditorium: 'Auditorium',
  meeting_room: 'Meeting room',
};

export const ITEM_TYPES = {
  electronics: 'Electronics',
  id_card: 'ID card',
  books: 'Books',
  clothing: 'Clothing',
  keys: 'Keys',
  wallet: 'Wallet',
  bottle: 'Bottle',
  other: 'Other',
};

/** The ticket number shown on every request, e.g. C360-4F2A1. */
export function ticketNo(id = '') {
  return `C360-${String(id).slice(-5).toUpperCase()}`;
}

export function fmtDate(d, withTime = true) {
  if (!d) return '';
  return new Date(d).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}

export function fmtDay(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return fmtDate(d, false);
}

/** Remaining time to a deadline, e.g. "5h left" or "2d overdue". */
export function slaLeft(dueAt) {
  const ms = new Date(dueAt).getTime() - Date.now();
  const abs = Math.abs(ms);
  const h = Math.round(abs / 3600000);
  const text = h >= 48 ? `${Math.round(h / 24)}d` : `${h}h`;
  return ms >= 0 ? `${text} left` : `${text} overdue`;
}

export function todayStr(offset = 0) {
  const d = new Date(Date.now() + offset * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function monthTitle(d = new Date()) {
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}
