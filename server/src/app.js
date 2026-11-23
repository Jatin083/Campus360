const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const { notFound, errorHandler } = require('./middleware/error');
const { UPLOAD_DIR } = require('./services/storage');

function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  // CORS allows only the frontend domain.
  app.use(cors({ origin: clientUrl.split(','), credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  // Local uploads (when Cloudinary is not configured)
  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/departments', require('./routes/departments'));
  app.use('/api/users', require('./routes/users'));
  app.use('/api/requests', require('./routes/requests'));
  app.use('/api/facilities', require('./routes/facilities'));
  app.use('/api/bookings', require('./routes/bookings'));
  app.use('/api/notices', require('./routes/notices'));
  app.use('/api/lostfound', require('./routes/lostfound'));
  app.use('/api/notifications', require('./routes/notifications'));
  app.use('/api/analytics', require('./routes/analytics'));

  // In production the API can also serve the built React app.
  const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
  if (process.env.SERVE_CLIENT === 'true') {
    app.use(express.static(clientDist));
    app.get(/^\/(?!api|uploads).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
