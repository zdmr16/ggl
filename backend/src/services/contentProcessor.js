const stringSimilarity = require('string-similarity');

class ContentProcessor {
  /**
   * Extract domain from URL
   * @param {string} url - Full URL
   * @returns {string} Domain name
   */
  extractDomain(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace('www.', '');
    } catch (error) {
      return url;
    }
  }

  /**
   * Group results by domain
   * @param {Array} results - Search results
   * @returns {Object} Results grouped by domain
   */
  groupByDomain(results) {
    const grouped = {};

    for (const result of results) {
      const domain = this.extractDomain(result.url);
      if (!grouped[domain]) {
        grouped[domain] = [];
      }
      grouped[domain].push(result);
    }

    return grouped;
  }

  /**
   * Calculate similarity between two content strings
   * @param {string} content1 - First content
   * @param {string} content2 - Second content
   * @returns {number} Similarity score (0-1)
   */
  calculateSimilarity(content1, content2) {
    if (!content1 || !content2) return 0;

    // Normalize content for comparison
    const normalized1 = this.normalizeContent(content1);
    const normalized2 = this.normalizeContent(content2);

    return stringSimilarity.compareTwoStrings(normalized1, normalized2);
  }

  /**
   * Normalize content for comparison
   * @param {string} content - Raw content
   * @returns {string} Normalized content
   */
  normalizeContent(content) {
    return content
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s]/g, '')
      .trim();
  }

  /**
   * Find and mark duplicate content within same domain
   * @param {Array} contents - Array of content objects with domain info
   * @param {number} threshold - Similarity threshold (default 0.9 = 90%)
   * @returns {Array} Contents with duplicate flags
   */
  findDuplicates(contents, threshold = 0.9) {
    // Group by domain first
    const byDomain = {};
    for (const content of contents) {
      const domain = content.domain;
      if (!byDomain[domain]) {
        byDomain[domain] = [];
      }
      byDomain[domain].push(content);
    }

    // Check similarity within each domain
    const results = [];

    for (const domain of Object.keys(byDomain)) {
      const domainContents = byDomain[domain];

      if (domainContents.length === 1) {
        // Single content from domain, not a duplicate
        results.push({ ...domainContents[0], isDuplicate: false, similarityScore: 0 });
        continue;
      }

      // Sort by quality score (highest first)
      domainContents.sort((a, b) => (b.qualityScore || 0) - (a.qualityScore || 0));

      // Keep track of non-duplicate content for comparison
      const kept = [domainContents[0]];
      results.push({ ...domainContents[0], isDuplicate: false, similarityScore: 0 });

      // Check each subsequent content against kept ones
      for (let i = 1; i < domainContents.length; i++) {
        const current = domainContents[i];
        let maxSimilarity = 0;
        let isDuplicate = false;

        for (const keptContent of kept) {
          const similarity = this.calculateSimilarity(
            current.mainContent,
            keptContent.mainContent
          );

          if (similarity > maxSimilarity) {
            maxSimilarity = similarity;
          }

          if (similarity >= threshold) {
            isDuplicate = true;
            break;
          }
        }

        results.push({
          ...current,
          isDuplicate,
          similarityScore: maxSimilarity
        });

        // If not duplicate, add to kept list
        if (!isDuplicate) {
          kept.push(current);
        }
      }
    }

    return results;
  }

  /**
   * Clean and filter content
   * @param {Array} contents - Raw contents
   * @returns {Array} Cleaned contents
   */
  cleanContent(contents) {
    return contents.map(content => ({
      ...content,
      mainContent: this.removeBoilerplate(content.mainContent || ''),
      title: this.cleanText(content.title || ''),
      h1: this.cleanText(content.h1 || ''),
      metaDescription: this.cleanText(content.metaDescription || '')
    }));
  }

  /**
   * Remove common boilerplate text
   * @param {string} content - Raw content
   * @returns {string} Cleaned content
   */
  removeBoilerplate(content) {
    // Remove common patterns
    let cleaned = content
      // Remove cookie consent messages
      .replace(/cookie[s]?\s*(policy|notice|consent|banner)/gi, '')
      // Remove social media share buttons text
      .replace(/(share|follow)\s*(on|us)\s*(facebook|twitter|linkedin|instagram)/gi, '')
      // Remove subscribe/newsletter prompts
      .replace(/subscribe\s*to\s*(our)?\s*newsletter/gi, '')
      // Remove copyright notices
      .replace(/copyright\s*©?\s*\d{4}/gi, '')
      // Remove excessive whitespace
      .replace(/\n{3,}/g, '\n\n')
      .replace(/\s{2,}/g, ' ')
      .trim();

    return cleaned;
  }

  /**
   * Clean text helper
   * @param {string} text - Raw text
   * @returns {string} Cleaned text
   */
  cleanText(text) {
    if (!text) return '';
    return text
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Extract keywords from content
   * @param {string} content - Content text
   * @param {number} limit - Max keywords to return
   * @returns {Array} Top keywords
   */
  extractKeywords(content, limit = 10) {
    if (!content) return [];

    // Simple keyword extraction based on word frequency
    const words = content
      .toLowerCase()
      .replace(/[^\w\sığüşöçİĞÜŞÖÇ]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3);

    // Count word frequency
    const frequency = {};
    for (const word of words) {
      frequency[word] = (frequency[word] || 0) + 1;
    }

    // Sort by frequency and return top keywords
    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([word, count]) => ({ word, count }));
  }
}

module.exports = new ContentProcessor();
