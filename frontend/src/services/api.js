import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Bir hata olustu';
    return Promise.reject(new Error(message));
  }
);

// Search API
export const searchApi = {
  // Start a new search
  startSearch: (data) => api.post('/search', data),

  // Get all sessions
  getAllSessions: () => api.get('/search'),

  // Get search status
  getStatus: (sessionId) => api.get(`/search/${sessionId}`),

  // Get search results
  getResults: (sessionId) => api.get(`/search/${sessionId}/results`),

  // Delete session
  deleteSession: (sessionId) => api.delete(`/search/${sessionId}`),
};

// Crawl API
export const crawlApi = {
  // Start crawling
  startCrawl: (sessionId) => api.post(`/crawl/${sessionId}`),

  // Get crawl status
  getStatus: (sessionId) => api.get(`/crawl/${sessionId}/status`),

  // Recrawl a URL
  recrawl: (sessionId, resultId) => api.post(`/crawl/${sessionId}/recrawl/${resultId}`),
};

// Content API
export const contentApi = {
  // Get all content for session
  getContent: (sessionId, includeDuplicates = false) =>
    api.get(`/content/${sessionId}`, { params: { includeDuplicates } }),

  // Get specific content
  getContentById: (sessionId, contentId) => api.get(`/content/${sessionId}/${contentId}`),

  // Compare content
  compareContent: (sessionId) => api.get(`/content/${sessionId}/compare`),

  // Generate content suggestions
  generateSuggestions: (data) => api.post('/content/generate', data),
};

export default api;
