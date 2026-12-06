const mongoose = require("mongoose");

let connectionPromise = null;

function getMongoUri() {
  // Accepts either name, so the API routes and the seed scripts use the same value
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!uri) {
    throw new Error(
      "MongoDB connection string is not set. Add MONGODB_URI to the environment variables."
    );
  }

  return uri;
}

async function connectDB() {
  // Already connected: reuse it
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Disconnected: forget the old promise so a new connection is made
  if (mongoose.connection.readyState === 0) {
    connectionPromise = null;
  }

  // Connecting: reuse the attempt that is already in progress
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(getMongoUri(), { serverSelectionTimeoutMS: 10000 })
      .then((instance) => {
        console.log(`MongoDB connected: ${instance.connection.host}`);
        return instance.connection;
      })
      .catch((error) => {
        connectionPromise = null;
        console.error("MongoDB connection error:", error.message);
        throw error;
      });
  }

  return connectionPromise;
}

module.exports = connectDB;