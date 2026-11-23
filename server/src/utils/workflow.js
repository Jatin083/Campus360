/**
 * Service request status workflow.
 * Each rule says which role may make the move and what extra condition applies.
 * Any move not listed here is forbidden (403).
 */
const TRANSITIONS = {
  'raised->assigned': { roles: ['admin'], check: () => null },
  // The person who raised it can withdraw it before anyone is assigned.
  'raised->closed': {
    roles: ['student', 'faculty'],
    check: ({ request, user }) => (isRaiser(request, user) ? null : 'Only the person who raised the request can withdraw it'),
  },
  'assigned->in_progress': {
    roles: ['staff'],
    check: ({ request, user }) => (isAssignee(request, user) ? null : 'Only the assigned staff member can start this request'),
  },
  'in_progress->resolved': {
    roles: ['staff'],
    check: ({ request, user, note }) => {
      if (!isAssignee(request, user)) return 'Only the assigned staff member can resolve this request';
      if (!note || !note.trim()) return { status: 400, msg: 'A resolution note is required' };
      return null;
    },
  },
  'resolved->closed': {
    roles: ['student', 'faculty'],
    check: ({ request, user }) => (isRaiser(request, user) ? null : 'Only the person who raised the request can close it'),
  },
  'resolved->in_progress': {
    roles: ['student', 'faculty'],
    check: ({ request, user }) => (isRaiser(request, user) ? null : 'Only the person who raised the request can reopen it'),
  },
};

function idOf(ref) {
  if (!ref) return null;
  return String(ref._id ?? ref);
}

function isAssignee(request, user) {
  return idOf(request.assignedTo) === String(user._id);
}

function isRaiser(request, user) {
  return idOf(request.raisedBy) === String(user._id);
}

/**
 * Returns null when the move is allowed, otherwise { status, msg }.
 * Assigning (raised->assigned) is done through the dedicated assign endpoint.
 */
function checkTransition({ request, user, to, note }) {
  const rule = TRANSITIONS[`${request.status}->${to}`];
  if (!rule || !rule.roles.includes(user.role)) {
    return { status: 403, msg: `You cannot move this request from "${request.status}" to "${to}"` };
  }
  const result = rule.check({ request, user, note });
  if (!result) return null;
  if (typeof result === 'string') return { status: 403, msg: result };
  return result;
}

module.exports = { TRANSITIONS, checkTransition, isAssignee, isRaiser };
