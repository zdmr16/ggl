const { v4: uuidv4 } = require('uuid');
const { runQuery, getOne, getAll } = require('../models/database');
const firecrawlService = require('../services/firecrawlService');
const contentProcessor = require('../services/contentProcessor');

class SearchController {
  /**
   * Start a new search session
   * POST /api/search
   */
  async startSearch(req, res) {
    try {
      const { keyword, country = 'tr', resultCount = 10, includeAds = false } = req.body;

      if (!keyword || keyword.trim().length === 0) {
        return res.status(400).json({ error: 'Keyword is required' });
      }

      // Create session
      const sessionId = uuidv4();
      await runQuery(
        `INSERT INTO search_sessions (id, keyword, country, result_count, include_ads, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [sessionId, keyword.trim(), country, resultCount, includeAds ? 1 : 0, 'searching']
      );

      // Start search in background
      this.performSearch(sessionId, keyword.trim(), country, resultCount, includeAds)
        .catch(err => console.error('Search error:', err));

      res.status(201).json({
        success: true,
        sessionId,
        message: 'Search started',
        status: 'searching'
      });
    } catch (error) {
      console.error('Start search error:', error);
      res.status(500).json({ error: 'Failed to start search' });
    }
  }

  /**
   * Perform the actual search
   */
  async performSearch(sessionId, keyword, country, resultCount, includeAds) {
    try {
      // Call FireCrawl API
      const results = await firecrawlService.googleSearch(keyword, country, resultCount);

      // Save results to database
      for (let i = 0; i < results.length; i++) {
        const result = results[i];
        const resultId = uuidv4();
        const domain = contentProcessor.extractDomain(result.url);
        const isAd = result.isAd || false;

        // Skip ads if not included
        if (!includeAds && isAd) continue;

        await runQuery(
          `INSERT INTO search_results (id, session_id, url, title, snippet, position, is_ad, domain)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [resultId, sessionId, result.url, result.title || '', result.description || '', i + 1, isAd ? 1 : 0, domain]
        );
      }

      // Update session status
      await runQuery(
        `UPDATE search_sessions SET status = ? WHERE id = ?`,
        ['completed', sessionId]
      );
    } catch (error) {
      console.error('Perform search error:', error);
      await runQuery(
        `UPDATE search_sessions SET status = ? WHERE id = ?`,
        ['failed', sessionId]
      );
    }
  }

  /**
   * Get search session status
   * GET /api/search/:sessionId
   */
  async getSearchStatus(req, res) {
    try {
      const { sessionId } = req.params;

      const session = await getOne(
        `SELECT * FROM search_sessions WHERE id = ?`,
        [sessionId]
      );

      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      const resultCount = await getOne(
        `SELECT COUNT(*) as count FROM search_results WHERE session_id = ?`,
        [sessionId]
      );

      res.json({
        success: true,
        session: {
          ...session,
          resultsFound: resultCount.count
        }
      });
    } catch (error) {
      console.error('Get search status error:', error);
      res.status(500).json({ error: 'Failed to get search status' });
    }
  }

  /**
   * Get search results
   * GET /api/search/:sessionId/results
   */
  async getSearchResults(req, res) {
    try {
      const { sessionId } = req.params;

      const session = await getOne(
        `SELECT * FROM search_sessions WHERE id = ?`,
        [sessionId]
      );

      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      const results = await getAll(
        `SELECT * FROM search_results WHERE session_id = ? ORDER BY position`,
        [sessionId]
      );

      // Group by domain
      const groupedResults = contentProcessor.groupByDomain(results);

      res.json({
        success: true,
        session,
        results,
        groupedResults,
        totalResults: results.length
      });
    } catch (error) {
      console.error('Get search results error:', error);
      res.status(500).json({ error: 'Failed to get search results' });
    }
  }

  /**
   * Get all search sessions
   * GET /api/search
   */
  async getAllSessions(req, res) {
    try {
      const sessions = await getAll(
        `SELECT * FROM search_sessions ORDER BY created_at DESC LIMIT 50`
      );

      res.json({
        success: true,
        sessions
      });
    } catch (error) {
      console.error('Get all sessions error:', error);
      res.status(500).json({ error: 'Failed to get sessions' });
    }
  }

  /**
   * Delete a search session
   * DELETE /api/search/:sessionId
   */
  async deleteSession(req, res) {
    try {
      const { sessionId } = req.params;

      // Delete related crawled content
      await runQuery(
        `DELETE FROM crawled_content WHERE result_id IN
         (SELECT id FROM search_results WHERE session_id = ?)`,
        [sessionId]
      );

      // Delete search results
      await runQuery(
        `DELETE FROM search_results WHERE session_id = ?`,
        [sessionId]
      );

      // Delete session
      await runQuery(
        `DELETE FROM search_sessions WHERE id = ?`,
        [sessionId]
      );

      res.json({
        success: true,
        message: 'Session deleted'
      });
    } catch (error) {
      console.error('Delete session error:', error);
      res.status(500).json({ error: 'Failed to delete session' });
    }
  }
}

module.exports = new SearchController();
