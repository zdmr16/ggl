const { v4: uuidv4 } = require('uuid');
const { runQuery, getOne, getAll } = require('../models/database');
const firecrawlService = require('../services/firecrawlService');
const contentProcessor = require('../services/contentProcessor');
const qualityAnalyzer = require('../services/qualityAnalyzer');

class CrawlController {
  /**
   * Start crawling for a session
   * POST /api/crawl/:sessionId
   */
  async startCrawl(req, res) {
    try {
      const { sessionId } = req.params;

      // Check session exists and is completed
      const session = await getOne(
        `SELECT * FROM search_sessions WHERE id = ?`,
        [sessionId]
      );

      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      if (session.status !== 'completed') {
        return res.status(400).json({ error: 'Search not completed yet' });
      }

      // Get search results
      const results = await getAll(
        `SELECT * FROM search_results WHERE session_id = ? ORDER BY position`,
        [sessionId]
      );

      if (results.length === 0) {
        return res.status(400).json({ error: 'No search results to crawl' });
      }

      // Update session status
      await runQuery(
        `UPDATE search_sessions SET status = ? WHERE id = ?`,
        ['crawling', sessionId]
      );

      // Start crawling in background
      this.performCrawl(sessionId, results)
        .catch(err => console.error('Crawl error:', err));

      res.json({
        success: true,
        message: 'Crawling started',
        totalUrls: results.length
      });
    } catch (error) {
      console.error('Start crawl error:', error);
      res.status(500).json({ error: 'Failed to start crawling' });
    }
  }

  /**
   * Perform the actual crawling
   */
  async performCrawl(sessionId, results) {
    try {
      for (const result of results) {
        try {
          // Check if already crawled
          const existing = await getOne(
            `SELECT id FROM crawled_content WHERE result_id = ?`,
            [result.id]
          );

          if (existing) continue;

          // Crawl the URL
          const content = await firecrawlService.scrapeUrl(result.url);
          const contentId = uuidv4();

          // Calculate initial quality score
          const qualityScore = qualityAnalyzer.calculateQualityScore(
            {
              title: content.title,
              h1: content.h1,
              metaDescription: content.metaDescription,
              wordCount: content.wordCount
            },
            result.position
          );

          // Save crawled content
          await runQuery(
            `INSERT INTO crawled_content
             (id, result_id, title, h1, meta_description, main_content, word_count, quality_score, crawl_status, crawled_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
            [
              contentId,
              result.id,
              content.title,
              content.h1,
              content.metaDescription,
              content.mainContent,
              content.wordCount,
              qualityScore,
              'completed'
            ]
          );
        } catch (error) {
          console.error(`Crawl failed for ${result.url}:`, error.message);

          // Save failed crawl record
          const contentId = uuidv4();
          await runQuery(
            `INSERT INTO crawled_content (id, result_id, crawl_status, crawled_at)
             VALUES (?, ?, ?, datetime('now'))`,
            [contentId, result.id, 'failed']
          );
        }
      }

      // Process duplicates
      await this.processDuplicates(sessionId);

      // Update session status
      await runQuery(
        `UPDATE search_sessions SET status = ? WHERE id = ?`,
        ['analyzed', sessionId]
      );
    } catch (error) {
      console.error('Perform crawl error:', error);
      await runQuery(
        `UPDATE search_sessions SET status = ? WHERE id = ?`,
        ['crawl_failed', sessionId]
      );
    }
  }

  /**
   * Process and mark duplicate content
   */
  async processDuplicates(sessionId) {
    try {
      // Get all crawled content for session
      const contents = await getAll(
        `SELECT cc.*, sr.domain, sr.position
         FROM crawled_content cc
         JOIN search_results sr ON cc.result_id = sr.id
         WHERE sr.session_id = ? AND cc.crawl_status = 'completed'`,
        [sessionId]
      );

      // Find duplicates
      const processedContents = contentProcessor.findDuplicates(
        contents.map(c => ({
          ...c,
          mainContent: c.main_content
        }))
      );

      // Update duplicate flags in database
      for (const content of processedContents) {
        await runQuery(
          `UPDATE crawled_content SET is_duplicate = ?, similarity_score = ? WHERE id = ?`,
          [content.isDuplicate ? 1 : 0, content.similarityScore, content.id]
        );
      }
    } catch (error) {
      console.error('Process duplicates error:', error);
    }
  }

  /**
   * Get crawl status for a session
   * GET /api/crawl/:sessionId/status
   */
  async getCrawlStatus(req, res) {
    try {
      const { sessionId } = req.params;

      const session = await getOne(
        `SELECT * FROM search_sessions WHERE id = ?`,
        [sessionId]
      );

      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      const stats = await getOne(
        `SELECT
           COUNT(*) as total,
           SUM(CASE WHEN cc.crawl_status = 'completed' THEN 1 ELSE 0 END) as completed,
           SUM(CASE WHEN cc.crawl_status = 'failed' THEN 1 ELSE 0 END) as failed,
           SUM(CASE WHEN cc.crawl_status = 'pending' THEN 1 ELSE 0 END) as pending
         FROM search_results sr
         LEFT JOIN crawled_content cc ON sr.id = cc.result_id
         WHERE sr.session_id = ?`,
        [sessionId]
      );

      res.json({
        success: true,
        sessionStatus: session.status,
        crawlStats: stats
      });
    } catch (error) {
      console.error('Get crawl status error:', error);
      res.status(500).json({ error: 'Failed to get crawl status' });
    }
  }

  /**
   * Recrawl a specific URL
   * POST /api/crawl/:sessionId/recrawl/:resultId
   */
  async recrawlUrl(req, res) {
    try {
      const { sessionId, resultId } = req.params;

      const result = await getOne(
        `SELECT * FROM search_results WHERE id = ? AND session_id = ?`,
        [resultId, sessionId]
      );

      if (!result) {
        return res.status(404).json({ error: 'Result not found' });
      }

      // Delete existing crawled content
      await runQuery(
        `DELETE FROM crawled_content WHERE result_id = ?`,
        [resultId]
      );

      // Recrawl
      try {
        const content = await firecrawlService.scrapeUrl(result.url);
        const contentId = uuidv4();

        const qualityScore = qualityAnalyzer.calculateQualityScore(
          {
            title: content.title,
            h1: content.h1,
            metaDescription: content.metaDescription,
            wordCount: content.wordCount
          },
          result.position
        );

        await runQuery(
          `INSERT INTO crawled_content
           (id, result_id, title, h1, meta_description, main_content, word_count, quality_score, crawl_status, crawled_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
          [
            contentId,
            resultId,
            content.title,
            content.h1,
            content.metaDescription,
            content.mainContent,
            content.wordCount,
            qualityScore,
            'completed'
          ]
        );

        res.json({
          success: true,
          message: 'URL recrawled successfully',
          content: {
            id: contentId,
            title: content.title,
            wordCount: content.wordCount
          }
        });
      } catch (error) {
        res.status(500).json({ error: `Recrawl failed: ${error.message}` });
      }
    } catch (error) {
      console.error('Recrawl error:', error);
      res.status(500).json({ error: 'Failed to recrawl URL' });
    }
  }
}

module.exports = new CrawlController();
