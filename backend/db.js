const mongoose = require('mongoose');
const { seedDatabase } = require('./utils/seed');

let isConnected = false;

async function initDatabase() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured in environment variables (.env).');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  });

  isConnected = true;
  console.log('[db] Connected to MongoDB:', mongoUri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'));

  await seedDatabase();
}

function getStorageMode() {
  return isConnected && mongoose.connection.readyState === 1 ? 'mongodb' : 'disconnected';
}

module.exports = {
  initDatabase,
  getStorageMode,
};
