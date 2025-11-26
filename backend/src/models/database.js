const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Initialize database tables
const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Search Sessions table
      db.run(`
        CREATE TABLE IF NOT EXISTS search_sessions (
          id TEXT PRIMARY KEY,
          keyword TEXT NOT NULL,
          country TEXT DEFAULT 'tr',
          result_count INTEGER DEFAULT 10,
          include_ads INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          status TEXT DEFAULT 'pending'
        )
      `);

      // Search Results table
      db.run(`
        CREATE TABLE IF NOT EXISTS search_results (
          id TEXT PRIMARY KEY,
          session_id TEXT NOT NULL,
          url TEXT NOT NULL,
          title TEXT,
          snippet TEXT,
          position INTEGER,
          is_ad INTEGER DEFAULT 0,
          domain TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (session_id) REFERENCES search_sessions(id)
        )
      `);

      // Crawled Content table
      db.run(`
        CREATE TABLE IF NOT EXISTS crawled_content (
          id TEXT PRIMARY KEY,
          result_id TEXT NOT NULL,
          title TEXT,
          h1 TEXT,
          meta_description TEXT,
          main_content TEXT,
          word_count INTEGER DEFAULT 0,
          is_duplicate INTEGER DEFAULT 0,
          similarity_score REAL DEFAULT 0,
          quality_score REAL DEFAULT 0,
          crawl_status TEXT DEFAULT 'pending',
          crawled_at DATETIME,
          FOREIGN KEY (result_id) REFERENCES search_results(id)
        )
      `, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Database tables initialized');
          resolve();
        }
      });
    });
  });
};

// Helper function to run queries with promises
const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

// Helper function to get single row
const getOne = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Helper function to get all rows
const getAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

module.exports = {
  db,
  initializeDatabase,
  runQuery,
  getOne,
  getAll
};
