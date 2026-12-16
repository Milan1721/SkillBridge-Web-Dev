const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer = null;

async function connectDB() {
  const configuredUri = process.env.MONGO_URI && process.env.MONGO_URI.trim();

  if (configuredUri) {
    try {
      const conn = await mongoose.connect(configuredUri);
      console.log(`MongoDB connected (configured URI): ${conn.connection.host}`);
      return { mode: 'configured', seededNeeded: false };
    } catch (err) {
      console.error('Failed to connect to configured MONGO_URI:', err.message);
      throw err;
    }
  }

  // Try local MongoDB briefly first, then fall back to embedded MongoMemoryServer
  try {
    const conn = await mongoose.connect('mongodb://127.0.0.1:27017/skillbridge', {
      serverSelectionTimeoutMS: 1500,
    });
    console.log(`MongoDB connected (local): ${conn.connection.host}`);
    return { mode: 'local', seededNeeded: true };
  } catch {
    console.log('Local MongoDB not detected. Starting embedded MongoDB Memory Server...');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    const conn = await mongoose.connect(uri);
    console.log(`Embedded MongoDB connected: ${conn.connection.host}`);
    return { mode: 'memory', seededNeeded: true };
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
