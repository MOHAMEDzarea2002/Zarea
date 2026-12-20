// Vercel serverless entry point - wraps the Express app in server.js
const connectDB = require('../config/db');

let app = null;
try {
  app = require('../server');
} catch (err) {
  console.error('Server initialization failed');
}

module.exports = async (req, res) => {
  if (!app) return res.status(500).json({ error: 'Internal server error' });
  try {
    await connectDB();
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
  return app(req, res);
};
