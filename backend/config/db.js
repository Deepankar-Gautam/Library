const mongoose = require('mongoose');

async function connectDB(uri = process.env.MONGO_URI) {
  if (process.env.DEMO_MODE === 'true') return null;
  if (!uri) throw new Error('MONGO_URI is not configured');
  if (/<(?:username|password|cluster)>/.test(uri) || /your[-_ ]?(cluster|username|password)/i.test(uri)) {
    throw new Error('MONGO_URI still contains example placeholders. Set it to a real MongoDB connection string in backend/.env. For local development, use mongodb://127.0.0.1:27017/library if MongoDB is installed and running.');
  }
  await mongoose.connect(uri);
  return mongoose.connection;
}

module.exports = connectDB;
