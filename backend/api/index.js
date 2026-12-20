// Vercel serverless entry point - wraps the Express app in server.js
const connectDB = require('../config/db');

let app = null;
try {
  app = require('../server');
} catch (err) {
  console.error('Server init failed:', err && err.message);
}

module.exports = async (req, res) => {
  if (!app) return res.status(500).json({ error: 'Server init failed' });
  try {
    await connectDB();
  } catch (err) {
    return res.status(500).json({
      error: 'Database connection failed',
      message: String(err && err.message),
      hasEnv: {
        mongo: Boolean(process.env.MONGO_URI),
        jwt: Boolean(process.env.JWT_SECRET),
        cloudinary: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
      },
    });
  }
  return app(req, res);
};
