const express = require('express');
const docsController = require('../controllers/docsController');
const { requireLogin, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Define static and admin routes before /:slug so they are not treated as slugs
router.get('/', docsController.getDocs);
router.get('/search', docsController.searchDocs);
router.get('/categories', docsController.getCategories);
router.get('/tree', docsController.getDocsTree);
router.get('/popular', docsController.getPopularDocs);
router.get('/latest', docsController.getLatestDocs);
router.get('/admin/all', requireLogin, requireAdmin, docsController.getAdminDocs);
router.get('/admin/:slug', requireLogin, requireAdmin, docsController.getAdminDocBySlug);
router.get('/:slug', docsController.getDocBySlug);

// Admin routes for creating, updating, and deleting docs
router.post('/', requireLogin, requireAdmin, docsController.createDoc);
router.put('/:id', requireLogin, requireAdmin, docsController.updateDoc);
router.delete('/:id', requireLogin, requireAdmin, docsController.deleteDoc);

module.exports = router;
