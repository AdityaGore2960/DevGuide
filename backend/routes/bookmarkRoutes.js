const express = require('express');
const bookmarkController = require('../controllers/bookmarkController');
const { requireLogin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', requireLogin, bookmarkController.getBookmarks);
router.post('/:docId', requireLogin, bookmarkController.toggleBookmark);

module.exports = router;

