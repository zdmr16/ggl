const express = require('express');
const router = express.Router();
const crawlController = require('../controllers/crawlController');

// POST /api/crawl/:sessionId - Start crawling for a session
router.post('/:sessionId', (req, res) => crawlController.startCrawl(req, res));

// GET /api/crawl/:sessionId/status - Get crawl status
router.get('/:sessionId/status', (req, res) => crawlController.getCrawlStatus(req, res));

// POST /api/crawl/:sessionId/recrawl/:resultId - Recrawl a specific URL
router.post('/:sessionId/recrawl/:resultId', (req, res) => crawlController.recrawlUrl(req, res));

module.exports = router;
