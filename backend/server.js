const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const docsRoutes = require('./routes/docsRoutes');
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const bookmarkRoutes = require('./routes/bookmarkRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const progressRoutes = require('./routes/progressRoutes');

// Load environment variables from .env file
dotenv.config();

const app = express();

// Allow requests from the frontend client URL (strip trailing slashes)
const rawOrigins = process.env.CLIENT_URL || 'http://localhost:5173';
const allowedOrigins = rawOrigins.split(',').map(function (url) {
  return url.trim().replace(/\/+$/, '');
});
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// Health check endpoint to verify the backend is running
app.get('/api/health', function (req, res) {
  res.json({ status: 'ok' });
});

// Mount documentation, authentication, chat, bookmark, and feedback routes
app.use('/api/docs', docsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/progress', progressRoutes);

const PORT = process.env.PORT || 5000;

// Connect to MongoDB and start the Express server
async function startServer() {
  await connectDB();
  app.listen(PORT, function () {
    console.log('Server running on port ' + PORT);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
