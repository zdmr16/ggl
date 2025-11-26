class QualityAnalyzer {
  /**
   * Calculate overall quality score for content
   * @param {Object} content - Content object
   * @param {number} position - Google search position
   * @returns {number} Quality score (0-100)
   */
  calculateQualityScore(content, position = 10) {
    const scores = {
      position: this.calculatePositionScore(position),
      contentLength: this.calculateContentLengthScore(content.wordCount || 0),
      titleQuality: this.calculateTitleScore(content.title, content.h1),
      metaDescription: this.calculateMetaScore(content.metaDescription),
      headingStructure: this.calculateHeadingScore(content.h1)
    };

    // Weighted average
    const weights = {
      position: 0.30,
      contentLength: 0.25,
      titleQuality: 0.20,
      metaDescription: 0.15,
      headingStructure: 0.10
    };

    let totalScore = 0;
    for (const [key, score] of Object.entries(scores)) {
      totalScore += score * weights[key];
    }

    return Math.round(totalScore * 100) / 100;
  }

  /**
   * Calculate score based on Google position
   * @param {number} position - Search result position (1-100)
   * @returns {number} Score (0-100)
   */
  calculatePositionScore(position) {
    if (position <= 3) return 100;
    if (position <= 5) return 90;
    if (position <= 10) return 80;
    if (position <= 20) return 60;
    if (position <= 50) return 40;
    return 20;
  }

  /**
   * Calculate score based on content length
   * @param {number} wordCount - Number of words
   * @returns {number} Score (0-100)
   */
  calculateContentLengthScore(wordCount) {
    // Optimal content length: 1500-2500 words
    if (wordCount >= 1500 && wordCount <= 2500) return 100;
    if (wordCount >= 1000 && wordCount < 1500) return 85;
    if (wordCount >= 2500 && wordCount <= 3500) return 85;
    if (wordCount >= 500 && wordCount < 1000) return 60;
    if (wordCount >= 3500 && wordCount <= 5000) return 60;
    if (wordCount < 300) return 30;
    if (wordCount > 5000) return 50;
    return 40;
  }

  /**
   * Calculate title quality score
   * @param {string} title - Page title
   * @param {string} h1 - H1 heading
   * @returns {number} Score (0-100)
   */
  calculateTitleScore(title, h1) {
    let score = 0;

    // Title exists and has good length (50-60 chars optimal)
    if (title) {
      const titleLength = title.length;
      if (titleLength >= 50 && titleLength <= 60) {
        score += 40;
      } else if (titleLength >= 30 && titleLength < 80) {
        score += 30;
      } else if (titleLength > 0) {
        score += 15;
      }
    }

    // H1 exists
    if (h1 && h1.length > 0) {
      score += 30;
    }

    // Title and H1 similarity (should be related but not identical)
    if (title && h1) {
      const similarity = this.calculateSimpleSimilarity(title, h1);
      if (similarity >= 0.3 && similarity <= 0.8) {
        score += 30; // Good - related but not duplicate
      } else if (similarity > 0.8) {
        score += 15; // Too similar
      } else {
        score += 10; // Too different
      }
    }

    return Math.min(score, 100);
  }

  /**
   * Calculate meta description score
   * @param {string} metaDescription - Meta description
   * @returns {number} Score (0-100)
   */
  calculateMetaScore(metaDescription) {
    if (!metaDescription) return 0;

    const length = metaDescription.length;

    // Optimal: 150-160 characters
    if (length >= 150 && length <= 160) return 100;
    if (length >= 120 && length < 150) return 80;
    if (length >= 160 && length <= 200) return 70;
    if (length >= 50 && length < 120) return 50;
    if (length > 200) return 40;
    return 20;
  }

  /**
   * Calculate heading structure score
   * @param {string} h1 - H1 heading
   * @returns {number} Score (0-100)
   */
  calculateHeadingScore(h1) {
    if (!h1) return 0;

    const length = h1.length;

    // Good H1 length: 20-70 characters
    if (length >= 20 && length <= 70) return 100;
    if (length >= 10 && length < 20) return 70;
    if (length > 70 && length <= 100) return 60;
    return 40;
  }

  /**
   * Simple string similarity calculation
   * @param {string} str1 - First string
   * @param {string} str2 - Second string
   * @returns {number} Similarity (0-1)
   */
  calculateSimpleSimilarity(str1, str2) {
    if (!str1 || !str2) return 0;

    const s1 = str1.toLowerCase().trim();
    const s2 = str2.toLowerCase().trim();

    if (s1 === s2) return 1;

    const words1 = new Set(s1.split(/\s+/));
    const words2 = new Set(s2.split(/\s+/));

    const intersection = [...words1].filter(word => words2.has(word));
    const union = new Set([...words1, ...words2]);

    return intersection.length / union.size;
  }

  /**
   * Analyze content and provide recommendations
   * @param {Object} content - Content object
   * @returns {Object} Analysis with recommendations
   */
  analyzeContent(content) {
    const analysis = {
      scores: {
        overall: 0,
        title: this.calculateTitleScore(content.title, content.h1),
        metaDescription: this.calculateMetaScore(content.metaDescription),
        contentLength: this.calculateContentLengthScore(content.wordCount || 0),
        heading: this.calculateHeadingScore(content.h1)
      },
      recommendations: []
    };

    // Generate recommendations
    if (!content.title || content.title.length < 30) {
      analysis.recommendations.push('Title cok kisa veya eksik. 50-60 karakter arasi ideal.');
    }

    if (!content.h1) {
      analysis.recommendations.push('H1 basligi eksik. Ana baslik ekleyin.');
    }

    if (!content.metaDescription || content.metaDescription.length < 120) {
      analysis.recommendations.push('Meta description eksik veya kisa. 150-160 karakter arasi ideal.');
    }

    if (content.wordCount < 1000) {
      analysis.recommendations.push('Icerik cok kisa. En az 1500 kelime onerilir.');
    }

    if (content.wordCount > 5000) {
      analysis.recommendations.push('Icerik cok uzun. Bolunmeyi dusunun.');
    }

    // Calculate overall score
    analysis.scores.overall = (
      analysis.scores.title * 0.25 +
      analysis.scores.metaDescription * 0.15 +
      analysis.scores.contentLength * 0.35 +
      analysis.scores.heading * 0.25
    );

    return analysis;
  }

  /**
   * Compare multiple contents and rank them
   * @param {Array} contents - Array of content objects
   * @returns {Array} Ranked contents with scores
   */
  rankContents(contents) {
    return contents
      .map((content, index) => ({
        ...content,
        qualityScore: this.calculateQualityScore(content, content.position || index + 1),
        analysis: this.analyzeContent(content)
      }))
      .sort((a, b) => b.qualityScore - a.qualityScore);
  }
}

module.exports = new QualityAnalyzer();
