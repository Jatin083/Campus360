const multer = require('multer');
const HttpError = require('../utils/httpError');

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB per image

// Files stay in memory, then go to Cloudinary or local disk (see services/storage.js).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 3 },
  fileFilter(_req, file, cb) {
    if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) return cb(null, true);
    cb(new HttpError(400, 'Only JPG, PNG, WEBP or GIF images are allowed'));
  },
});

module.exports = upload;
