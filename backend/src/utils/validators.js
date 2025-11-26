/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean}
 */
const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate keyword
 * @param {string} keyword - Keyword to validate
 * @returns {Object} Validation result
 */
const validateKeyword = (keyword) => {
  if (!keyword || typeof keyword !== 'string') {
    return { valid: false, error: 'Keyword is required' };
  }

  const trimmed = keyword.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Keyword cannot be empty' };
  }

  if (trimmed.length < 2) {
    return { valid: false, error: 'Keyword must be at least 2 characters' };
  }

  if (trimmed.length > 200) {
    return { valid: false, error: 'Keyword must be less than 200 characters' };
  }

  return { valid: true, value: trimmed };
};

/**
 * Validate country code
 * @param {string} country - Country code
 * @returns {Object} Validation result
 */
const validateCountry = (country) => {
  const validCountries = ['tr', 'us', 'gb', 'de', 'fr', 'es', 'it', 'nl', 'br', 'au'];

  if (!country) {
    return { valid: true, value: 'tr' }; // Default
  }

  const code = country.toLowerCase().trim();

  if (!validCountries.includes(code)) {
    return { valid: false, error: `Invalid country. Valid options: ${validCountries.join(', ')}` };
  }

  return { valid: true, value: code };
};

/**
 * Validate result count
 * @param {number} count - Result count
 * @returns {Object} Validation result
 */
const validateResultCount = (count) => {
  const validCounts = [10, 20, 50, 100];

  if (!count) {
    return { valid: true, value: 10 }; // Default
  }

  const num = parseInt(count, 10);

  if (isNaN(num)) {
    return { valid: false, error: 'Result count must be a number' };
  }

  if (!validCounts.includes(num)) {
    return { valid: false, error: `Invalid result count. Valid options: ${validCounts.join(', ')}` };
  }

  return { valid: true, value: num };
};

/**
 * Validate UUID format
 * @param {string} id - UUID to validate
 * @returns {boolean}
 */
const isValidUUID = (id) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

/**
 * Validate search request body
 * @param {Object} body - Request body
 * @returns {Object} Validation result
 */
const validateSearchRequest = (body) => {
  const errors = [];

  const keywordResult = validateKeyword(body.keyword);
  if (!keywordResult.valid) {
    errors.push(keywordResult.error);
  }

  const countryResult = validateCountry(body.country);
  if (!countryResult.valid) {
    errors.push(countryResult.error);
  }

  const countResult = validateResultCount(body.resultCount);
  if (!countResult.valid) {
    errors.push(countResult.error);
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      keyword: keywordResult.value,
      country: countryResult.value,
      resultCount: countResult.value,
      includeAds: Boolean(body.includeAds)
    }
  };
};

module.exports = {
  isValidUrl,
  validateKeyword,
  validateCountry,
  validateResultCount,
  isValidUUID,
  validateSearchRequest
};
