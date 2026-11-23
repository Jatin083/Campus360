const multer = require('multer');

function notFound(req, res) {
  res.status(404).json({ msg: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 5 MB or less' : err.code === 'LIMIT_FILE_COUNT' ? 'Up to 3 images allowed' : err.message;
    return res.status(400).json({ msg });
  }
  if (err.name === 'ValidationError') {
    const first = Object.values(err.errors)[0];
    return res.status(400).json({ msg: first?.message || 'Invalid data' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ msg: `Invalid ${err.path}` });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    return res.status(409).json({ msg: `That ${field} is already in use` });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    msg: status >= 500 ? 'Something went wrong on the server' : err.message,
    ...(err.details ? { errors: err.details } : {}),
  });
}

module.exports = { notFound, errorHandler };
