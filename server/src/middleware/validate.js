const { validationResult } = require('express-validator');
const HttpError = require('../utils/httpError');

/** Runs after express-validator chains; returns 400 with field errors. */
function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((e) => ({ field: e.path, msg: e.msg }));
  throw new HttpError(400, errors[0].msg, errors);
}

module.exports = validate;
