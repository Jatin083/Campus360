require('dotenv').config();
// Dates like "today" for bookings and times in emails follow the campus clock.
process.env.TZ = process.env.TZ || 'Asia/Kolkata';
const http = require('http');
const createApp = require('./app');
const { connectDB } = require('./config/db');
const { initSocket } = require('./services/socket');
const { startSlaJob } = require('./jobs/slaJob');
const { seed } = require('./seed');

async function main() {
  if (!process.env.JWT_SECRET) {
    if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET is required in production');
    process.env.JWT_SECRET = 'dev-only-secret-change-me';
    console.warn('[auth] JWT_SECRET not set - using an insecure development secret');
  }

  const inMemory = await connectDB();
  // In-memory development databases always get demo data; a real database only when SEED_DEMO=true
  // (seed() skips itself when users already exist, so real data is never touched).
  if (inMemory || process.env.SEED_DEMO === 'true') await seed({ quiet: !process.env.SEED_DEMO });

  const app = createApp();
  const server = http.createServer(app);
  initSocket(server, (process.env.CLIENT_URL || 'http://localhost:5173').split(','));
  startSlaJob();

  const port = Number(process.env.PORT) || 5000;
  server.listen(port, () => console.log(`[api] Campus360 API on http://localhost:${port}`));

  const shutdown = (signal) => {
    console.log(`[api] ${signal} received, closing`);
    server.close(async () => {
      await require('mongoose').disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
