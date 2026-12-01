const express = require('express');
const feedbackController = require('../controllers/feedbackController');
const { requireLogin, optionalLogin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/:docId', requireLogin, feedbackController.submitFeedback);
router.get('/:docId', optionalLogin, feedbackController.getFeedback);

module.exports = router;

