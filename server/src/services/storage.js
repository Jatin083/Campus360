const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

let cloudinary = null;
if (process.env.CLOUDINARY_URL) {
  // The SDK reads CLOUDINARY_URL from the environment.
  cloudinary = require('cloudinary').v2;
}

/**
 * Saves an uploaded image and returns its public URL.
 * Uses Cloudinary when CLOUDINARY_URL is set (resized and auto-converted),
 * otherwise writes to server/uploads and serves it from /uploads.
 */
async function saveImage(file, folder = 'campus360') {
  if (cloudinary) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, transformation: [{ width: 1280, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }] },
        (err, res) => (err ? reject(err) : resolve(res))
      );
      stream.end(file.buffer);
    });
    return result.secure_url;
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXT[file.mimetype] || '.img'}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return `/uploads/${name}`;
}

async function saveImages(files = [], folder) {
  return Promise.all(files.map((f) => saveImage(f, folder)));
}

module.exports = { saveImage, saveImages, UPLOAD_DIR };
