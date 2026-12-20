const mongoose = require("mongoose");

// Reuse the connection across serverless invocations (Vercel) and normal runs.
let cached = global.__mongoConnection;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!cached) {
    cached = mongoose
      .connect(process.env.MONGO_URI)
      .then(() => mongoose.connection);
    global.__mongoConnection = cached;
  }

  try {
    const conn = await cached;
    console.log("MongoDB Atlas Connected Successfully");
    return conn;
  } catch (error) {
    global.__mongoConnection = null;
    console.log("Database Connection Error:", error.message);
    if (!process.env.VERCEL) process.exit(1);
    throw error;
  }
};

module.exports = connectDB;
