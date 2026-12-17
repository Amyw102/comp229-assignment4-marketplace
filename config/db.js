const mongoose = require('mongoose');

/**
 * Connect Mongoose to the Marketplace database.
 * The URI comes from .env so the same code works locally, in a container or
 * against MongoDB Atlas. The fallback makes the project runnable out of the box.
 */
async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/Marketplace';

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log(
    `MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`
  );

  return mongoose.connection;
}

module.exports = connectDatabase;
