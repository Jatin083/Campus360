const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function isValidTime(t) {
  return typeof t === 'string' && TIME_RE.test(t);
}

/**
 * Two slots overlap if one starts before the other ends.
 * Touching slots (10:00-11:00 and 11:00-12:00) do not overlap.
 * Times are "HH:MM" strings, so plain string comparison is correct.
 */
function slotsOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

module.exports = { isValidTime, slotsOverlap };
