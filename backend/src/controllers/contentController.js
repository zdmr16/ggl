const { getOne, getAll } = require('../models/database');
const contentProcessor = require('../services/contentProcessor');
const qualityAnalyzer = require('../services/qualityAnalyzer');

class ContentController {
  /**
   * Get all crawled content for a session
   * GET /api/content/:sessionId
   */
  async getContent(req, res) {
    try {
      const { sessionId } = req.params;
      const { includeDuplicates = 'false' } = req.query;

      const session = await getOne(
        `SELECT * FROM search_sessions WHERE id = ?`,
        [sessionId]
      );

      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      let query = `
        SELECT
          cc.*,
          sr.url,
          sr.position,
          sr.domain,
          sr.is_ad
        FROM crawled_content cc
        JOIN search_results sr ON cc.result_id = sr.id
        WHERE sr.session_id = ? AND cc.crawl_status = 'completed'
      `;

      if (includeDuplicates !== 'true') {
        query += ` AND cc.is_duplicate = 0`;
      }

      query += ` ORDER BY cc.quality_score DESC`;

      const contents = await getAll(query, [sessionId]);

      // Calculate statistics
      const stats = this.calculateStats(contents);

      res.json({
        success: true,
        session,
        contents,
        stats
      });
    } catch (error) {
      console.error('Get content error:', error);
      res.status(500).json({ error: 'Failed to get content' });
    }
  }

  /**
   * Get single content by ID
   * GET /api/content/:sessionId/:contentId
   */
  async getContentById(req, res) {
    try {
      const { sessionId, contentId } = req.params;

      const content = await getOne(
        `SELECT
          cc.*,
          sr.url,
          sr.position,
          sr.domain,
          sr.snippet
        FROM crawled_content cc
        JOIN search_results sr ON cc.result_id = sr.id
        WHERE cc.id = ? AND sr.session_id = ?`,
        [contentId, sessionId]
      );

      if (!content) {
        return res.status(404).json({ error: 'Content not found' });
      }

      // Get detailed analysis
      const analysis = qualityAnalyzer.analyzeContent({
        title: content.title,
        h1: content.h1,
        metaDescription: content.meta_description,
        wordCount: content.word_count
      });

      // Extract keywords
      const keywords = contentProcessor.extractKeywords(content.main_content, 15);

      res.json({
        success: true,
        content,
        analysis,
        keywords
      });
    } catch (error) {
      console.error('Get content by ID error:', error);
      res.status(500).json({ error: 'Failed to get content' });
    }
  }

  /**
   * Get content comparison for a session
   * GET /api/content/:sessionId/compare
   */
  async compareContent(req, res) {
    try {
      const { sessionId } = req.params;

      const contents = await getAll(
        `SELECT
          cc.*,
          sr.url,
          sr.position,
          sr.domain
        FROM crawled_content cc
        JOIN search_results sr ON cc.result_id = sr.id
        WHERE sr.session_id = ? AND cc.crawl_status = 'completed' AND cc.is_duplicate = 0
        ORDER BY cc.quality_score DESC`,
        [sessionId]
      );

      if (contents.length === 0) {
        return res.status(404).json({ error: 'No content found for comparison' });
      }

      // Rank and compare contents
      const rankedContents = qualityAnalyzer.rankContents(
        contents.map(c => ({
          ...c,
          metaDescription: c.meta_description,
          mainContent: c.main_content,
          wordCount: c.word_count
        }))
      );

      // Get common keywords across all content
      const allKeywords = [];
      for (const content of contents) {
        const keywords = contentProcessor.extractKeywords(content.main_content, 10);
        allKeywords.push(...keywords);
      }

      // Find most common keywords
      const keywordFrequency = {};
      for (const kw of allKeywords) {
        keywordFrequency[kw.word] = (keywordFrequency[kw.word] || 0) + kw.count;
      }

      const commonKeywords = Object.entries(keywordFrequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(([word, count]) => ({ word, count }));

      res.json({
        success: true,
        comparison: {
          totalContents: rankedContents.length,
          rankedContents,
          commonKeywords,
          averageWordCount: Math.round(
            contents.reduce((sum, c) => sum + (c.word_count || 0), 0) / contents.length
          ),
          averageQualityScore: Math.round(
            contents.reduce((sum, c) => sum + (c.quality_score || 0), 0) / contents.length * 100
          ) / 100
        }
      });
    } catch (error) {
      console.error('Compare content error:', error);
      res.status(500).json({ error: 'Failed to compare content' });
    }
  }

  /**
   * Generate content suggestions
   * POST /api/content/generate
   */
  async generateSuggestions(req, res) {
    try {
      const { sessionId, keyword } = req.body;

      if (!sessionId) {
        return res.status(400).json({ error: 'Session ID is required' });
      }

      // Get analyzed content
      const contents = await getAll(
        `SELECT
          cc.*,
          sr.url,
          sr.position,
          sr.domain
        FROM crawled_content cc
        JOIN search_results sr ON cc.result_id = sr.id
        WHERE sr.session_id = ? AND cc.crawl_status = 'completed' AND cc.is_duplicate = 0
        ORDER BY cc.quality_score DESC
        LIMIT 10`,
        [sessionId]
      );

      if (contents.length === 0) {
        return res.status(404).json({ error: 'No analyzed content found' });
      }

      // Analyze top performing content
      const topContent = contents[0];
      const avgWordCount = Math.round(
        contents.reduce((sum, c) => sum + (c.word_count || 0), 0) / contents.length
      );

      // Extract common topics from titles
      const titles = contents.map(c => c.title).filter(t => t);
      const h1s = contents.map(c => c.h1).filter(h => h);

      // Extract keywords from all content
      const allKeywords = [];
      for (const content of contents) {
        const keywords = contentProcessor.extractKeywords(content.main_content, 10);
        allKeywords.push(...keywords);
      }

      // Find most important keywords
      const keywordFrequency = {};
      for (const kw of allKeywords) {
        keywordFrequency[kw.word] = (keywordFrequency[kw.word] || 0) + kw.count;
      }

      const topKeywords = Object.entries(keywordFrequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .map(([word, count]) => ({ word, count }));

      // Generate suggestions
      const suggestions = {
        recommendedLength: {
          min: Math.max(1000, avgWordCount - 500),
          optimal: avgWordCount,
          max: avgWordCount + 1000
        },
        titleSuggestions: this.generateTitleSuggestions(titles, keyword),
        keywordsToInclude: topKeywords,
        structureSuggestions: this.generateStructureSuggestions(contents),
        contentOutline: this.generateOutline(contents, keyword),
        competitorInsights: {
          topCompetitor: {
            url: topContent.url,
            wordCount: topContent.word_count,
            qualityScore: topContent.quality_score
          },
          averageWordCount: avgWordCount,
          commonTopics: this.extractCommonTopics(h1s)
        }
      };

      res.json({
        success: true,
        suggestions
      });
    } catch (error) {
      console.error('Generate suggestions error:', error);
      res.status(500).json({ error: 'Failed to generate suggestions' });
    }
  }

  /**
   * Calculate statistics for content list
   */
  calculateStats(contents) {
    if (contents.length === 0) {
      return {
        totalContent: 0,
        avgWordCount: 0,
        avgQualityScore: 0,
        domainsAnalyzed: 0
      };
    }

    const domains = new Set(contents.map(c => c.domain));

    return {
      totalContent: contents.length,
      avgWordCount: Math.round(
        contents.reduce((sum, c) => sum + (c.word_count || 0), 0) / contents.length
      ),
      avgQualityScore: Math.round(
        contents.reduce((sum, c) => sum + (c.quality_score || 0), 0) / contents.length * 100
      ) / 100,
      domainsAnalyzed: domains.size,
      topDomains: this.getTopDomains(contents)
    };
  }

  /**
   * Get top domains by quality
   */
  getTopDomains(contents) {
    const domainScores = {};
    for (const content of contents) {
      if (!domainScores[content.domain]) {
        domainScores[content.domain] = {
          domain: content.domain,
          count: 0,
          totalScore: 0
        };
      }
      domainScores[content.domain].count++;
      domainScores[content.domain].totalScore += content.quality_score || 0;
    }

    return Object.values(domainScores)
      .map(d => ({
        ...d,
        avgScore: Math.round(d.totalScore / d.count * 100) / 100
      }))
      .sort((a, b) => b.avgScore - a.avgScore)
      .slice(0, 5);
  }

  /**
   * Generate title suggestions
   */
  generateTitleSuggestions(titles, keyword) {
    // Analyze patterns in existing titles
    const patterns = [];

    // Count words that appear frequently
    const wordCount = {};
    for (const title of titles) {
      const words = title.toLowerCase().split(/\s+/);
      for (const word of words) {
        if (word.length > 3) {
          wordCount[word] = (wordCount[word] || 0) + 1;
        }
      }
    }

    const commonWords = Object.entries(wordCount)
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word]) => word);

    return {
      recommendedLength: '50-60 karakter',
      commonWords,
      tips: [
        'Anahtar kelimeyi basliga ekleyin',
        'Rakamlar dikkat ceker (orn: "10 En Iyi...")',
        'Yil eklemek guncellik hissi verir',
        'Soru formatı merak uyandırır'
      ]
    };
  }

  /**
   * Generate structure suggestions
   */
  generateStructureSuggestions(contents) {
    return {
      recommendedSections: [
        'Giris ve tanim',
        'Ana konular (H2 basliklari)',
        'Alt basliklar (H3)',
        'Ornekler ve aciklamalar',
        'Sonuc ve ozet',
        'SSS bolumu'
      ],
      tips: [
        'Her 300 kelimede bir alt baslik kullanin',
        'Listeler ve madde isaretleri okumayı kolaylastirir',
        'Gorseller ve infografikler ekleyin',
        'Ic linkleme yapin'
      ]
    };
  }

  /**
   * Generate content outline
   */
  generateOutline(contents, keyword) {
    // Extract H1s and create outline
    const h1s = contents.map(c => c.h1).filter(h => h);

    return {
      suggestedTitle: keyword ? `${keyword} - Kapsamli Rehber` : 'Baslik Onerisi',
      sections: [
        { type: 'h2', text: `${keyword || 'Konu'} Nedir?` },
        { type: 'h2', text: 'Neden Onemli?' },
        { type: 'h2', text: 'Nasil Yapilir?' },
        { type: 'h3', text: 'Adim 1' },
        { type: 'h3', text: 'Adim 2' },
        { type: 'h3', text: 'Adim 3' },
        { type: 'h2', text: 'En Iyi Uygulamalar' },
        { type: 'h2', text: 'Sik Sorulan Sorular' },
        { type: 'h2', text: 'Sonuc' }
      ],
      competitorH1s: h1s.slice(0, 5)
    };
  }

  /**
   * Extract common topics from headings
   */
  extractCommonTopics(headings) {
    const topics = [];
    for (const h of headings) {
      if (h) {
        topics.push(h.toLowerCase().trim());
      }
    }
    return [...new Set(topics)].slice(0, 10);
  }
}

module.exports = new ContentController();
