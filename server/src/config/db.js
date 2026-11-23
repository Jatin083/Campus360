const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connects to MongoDB.
 * If MONGO_URI is empty (local development), starts an in-memory MongoDB
 * so the project runs without installing anything. Returns true when the
 * in-memory database was used, so the caller can seed demo data.
 */
async function connectDB() {
  let uri = process.env.MONGO_URI;
  let inMemory = false;

  if (!uri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGO_URI is required in production');
    }
    // Loaded lazily: it is a dev dependency.
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('campus360');
    inMemory = true;
    console.log('[db] MONGO_URI not set - using in-memory MongoDB (data resets on restart)');
  }

  await mongoose.connect(uri);
  console.log('[db] connected');
  return inMemory;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

module.exports = { connectDB, disconnectDB };
