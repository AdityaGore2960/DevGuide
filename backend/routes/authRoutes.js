const express = require('express');
const authController = require('../controllers/authController');
const { requireLogin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', requireLogin, authController.getMe);

module.exports = router;

