const axios = require('axios');

const FIRECRAWL_API_URL = 'https://api.firecrawl.dev/v1';

class FirecrawlService {
  constructor() {
    this.apiKey = process.env.FIRECRAWL_API_KEY;
    this.client = axios.create({
      baseURL: FIRECRAWL_API_URL,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Perform Google search using FireCrawl
   * @param {string} keyword - Search keyword
   * @param {string} country - Country code (e.g., 'tr', 'us')
   * @param {number} limit - Number of results to return
   * @returns {Promise<Array>} Search results
   */
  async googleSearch(keyword, country = 'tr', limit = 10) {
    try {
      const response = await this.client.post('/search', {
        query: keyword,
        limit: limit,
        lang: country === 'tr' ? 'tr' : 'en',
        country: country.toUpperCase(),
        searchOptions: {
          limit: limit
        }
      });

      return response.data.data || [];
    } catch (error) {
      console.error('FireCrawl search error:', error.response?.data || error.message);
      throw new Error(`Google search failed: ${error.message}`);
    }
  }

  /**
   * Scrape content from a URL using FireCrawl
   * @param {string} url - URL to scrape
   * @returns {Promise<Object>} Scraped content
   */
  async scrapeUrl(url) {
    try {
      const response = await this.client.post('/scrape', {
        url: url,
        formats: ['markdown', 'html'],
        onlyMainContent: true,
        includeTags: ['title', 'h1', 'meta'],
        waitFor: 3000
      });

      const data = response.data.data || {};

      return {
        title: data.metadata?.title || '',
        h1: this.extractH1(data.html || ''),
        metaDescription: data.metadata?.description || '',
        mainContent: data.markdown || '',
        html: data.html || '',
        wordCount: this.countWords(data.markdown || '')
      };
    } catch (error) {
      console.error('FireCrawl scrape error:', error.response?.data || error.message);
      throw new Error(`URL scrape failed: ${error.message}`);
    }
  }

  /**
   * Batch scrape multiple URLs
   * @param {Array<string>} urls - URLs to scrape
   * @returns {Promise<Array>} Array of scraped content
   */
  async batchScrape(urls) {
    const results = [];

    for (const url of urls) {
      try {
        const content = await this.scrapeUrl(url);
        results.push({ url, success: true, content });
      } catch (error) {
        results.push({ url, success: false, error: error.message });
      }

      // Rate limiting - wait 1 second between requests
      await this.sleep(1000);
    }

    return results;
  }

  /**
   * Extract H1 from HTML content
   * @param {string} html - HTML content
   * @returns {string} First H1 content
   */
  extractH1(html) {
    const match = html.match(/<h1[^>]*>(.*?)<\/h1>/i);
    if (match) {
      // Remove HTML tags from H1 content
      return match[1].replace(/<[^>]*>/g, '').trim();
    }
    return '';
  }

  /**
   * Count words in text
   * @param {string} text - Text content
   * @returns {number} Word count
   */
  countWords(text) {
    if (!text) return 0;
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  }

  /**
   * Sleep helper
   * @param {number} ms - Milliseconds to sleep
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new FirecrawlService();
