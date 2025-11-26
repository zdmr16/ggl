const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

// GET /api/search - Get all search sessions
router.get('/', (req, res) => searchController.getAllSessions(req, res));

// POST /api/search - Start a new search
router.post('/', (req, res) => searchController.startSearch(req, res));

// GET /api/search/:sessionId - Get search status
router.get('/:sessionId', (req, res) => searchController.getSearchStatus(req, res));

// GET /api/search/:sessionId/results - Get search results
router.get('/:sessionId/results', (req, res) => searchController.getSearchResults(req, res));

// DELETE /api/search/:sessionId - Delete a session
router.delete('/:sessionId', (req, res) => searchController.deleteSession(req, res));

module.exports = router;
