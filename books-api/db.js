// db.js
// Uses Node's BUILT-IN sqlite module (node:sqlite) - no native compilation,
// no Python/build-tools required. Available in Node.js v22.5+.
// Sets up a local SQLite database file (books.db) and creates the
// `books` table if it doesn't already exist.

const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const DB_PATH = path.join(__dirname, "books.db");
const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    title         TEXT    NOT NULL,
    author        TEXT    NOT NULL,
    isbn          TEXT    UNIQUE,
    publishedYear INTEGER,
    genre         TEXT,
    price         REAL,
    createdAt     TEXT    NOT NULL DEFAULT (datetime('now')),
    updatedAt     TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

module.exports = db;
