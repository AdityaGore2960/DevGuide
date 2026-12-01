const express = require('express');
const rateLimit = require('express-rate-limit');
const chatController = require('../controllers/chatController');
const { requireLogin, optionalLogin } = require('../middleware/authMiddleware');

const router = express.Router();

// Limit chat requests to 10 per minute per IP address
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many chat requests. Please wait a minute and try again.' },
});

router.post('/', chatLimiter, optionalLogin, chatController.sendChat);
router.get('/history', requireLogin, chatController.getChatHistory);
router.delete('/history', requireLogin, chatController.clearChatHistory);

module.exports = router;
