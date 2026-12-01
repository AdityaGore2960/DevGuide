const express = require('express');
const progressController = require('../controllers/progressController');
const { requireLogin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', requireLogin, progressController.getProgress);
router.post('/:docId', requireLogin, progressController.toggleProgress);

module.exports = router;

