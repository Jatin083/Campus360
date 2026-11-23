const { slotsOverlap, isValidTime } = require('../src/utils/overlap');
const { computeDueAt, isOverdue } = require('../src/utils/sla');
const { checkTransition } = require('../src/utils/workflow');

describe('slot overlap', () => {
  test('overlapping slots clash', () => {
    expect(slotsOverlap('10:00', '12:00', '11:00', '13:00')).toBe(true);
    expect(slotsOverlap('10:00', '12:00', '09:00', '10:30')).toBe(true);
    expect(slotsOverlap('10:00', '12:00', '10:30', '11:30')).toBe(true);
  });
  test('touching slots do not clash', () => {
    expect(slotsOverlap('10:00', '11:00', '11:00', '12:00')).toBe(false);
    expect(slotsOverlap('11:00', '12:00', '10:00', '11:00')).toBe(false);
  });
  test('validates HH:MM', () => {
    expect(isValidTime('09:30')).toBe(true);
    expect(isValidTime('9:30')).toBe(false);
    expect(isValidTime('24:00')).toBe(false);
  });
});

describe('SLA deadline', () => {
  const from = new Date('2026-01-01T00:00:00Z');
  test('high = 24h, medium = 3 days, low = 7 days', () => {
    expect(computeDueAt('high', from).toISOString()).toBe('2026-01-02T00:00:00.000Z');
    expect(computeDueAt('medium', from).toISOString()).toBe('2026-01-04T00:00:00.000Z');
    expect(computeDueAt('low', from).toISOString()).toBe('2026-01-08T00:00:00.000Z');
  });
  test('only open requests can be overdue', () => {
    const dueAt = new Date('2026-01-02T00:00:00Z');
    const later = new Date('2026-01-03T00:00:00Z');
    expect(isOverdue({ status: 'in_progress', dueAt }, later)).toBe(true);
    expect(isOverdue({ status: 'resolved', dueAt }, later)).toBe(false);
    expect(isOverdue({ status: 'raised', dueAt }, from)).toBe(false);
  });
});

describe('status workflow', () => {
  const student = { _id: 's1', role: 'student' };
  const staff = { _id: 't1', role: 'staff' };
  const otherStaff = { _id: 't2', role: 'staff' };
  const req = (status) => ({ status, raisedBy: 's1', assignedTo: 't1' });

  test('assigned staff can start work', () => {
    expect(checkTransition({ request: req('assigned'), user: staff, to: 'in_progress' })).toBeNull();
  });
  test('other staff cannot', () => {
    expect(checkTransition({ request: req('assigned'), user: otherStaff, to: 'in_progress' }).status).toBe(403);
  });
  test('resolving needs a note', () => {
    expect(checkTransition({ request: req('in_progress'), user: staff, to: 'resolved' }).status).toBe(400);
    expect(checkTransition({ request: req('in_progress'), user: staff, to: 'resolved', note: 'done' })).toBeNull();
  });
  test('student closes or reopens a resolved request', () => {
    expect(checkTransition({ request: req('resolved'), user: student, to: 'closed' })).toBeNull();
    expect(checkTransition({ request: req('resolved'), user: student, to: 'in_progress' })).toBeNull();
  });
  test('skipping steps is forbidden', () => {
    expect(checkTransition({ request: req('raised'), user: student, to: 'resolved' }).status).toBe(403);
    expect(checkTransition({ request: req('assigned'), user: staff, to: 'resolved', note: 'x' }).status).toBe(403);
  });
});
