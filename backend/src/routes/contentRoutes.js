const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');

// POST /api/content/generate - Generate content suggestions
router.post('/generate', (req, res) => contentController.generateSuggestions(req, res));

// GET /api/content/:sessionId - Get all content for a session
router.get('/:sessionId', (req, res) => contentController.getContent(req, res));

// GET /api/content/:sessionId/compare - Compare content
router.get('/:sessionId/compare', (req, res) => contentController.compareContent(req, res));

// GET /api/content/:sessionId/:contentId - Get specific content
router.get('/:sessionId/:contentId', (req, res) => contentController.getContentById(req, res));

module.exports = router;
