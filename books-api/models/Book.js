// models/Book.js
// Small data-access layer around the `books` table.
// Keeping DB calls here (instead of in routes) keeps route handlers thin.

const db = require("../db");

const Book = {
  getAll() {
    return db.prepare("SELECT * FROM books ORDER BY id DESC").all();
  },

  getById(id) {
    return db.prepare("SELECT * FROM books WHERE id = ?").get(id) || null;
  },

  create({ title, author, isbn, publishedYear, genre, price }) {
    const stmt = db.prepare(`
      INSERT INTO books (title, author, isbn, publishedYear, genre, price)
      VALUES (@title, @author, @isbn, @publishedYear, @genre, @price)
    `);
    const info = stmt.run({
      title,
      author,
      isbn: isbn ?? null,
      publishedYear: publishedYear ?? null,
      genre: genre ?? null,
      price: price ?? null,
    });
    return Book.getById(info.lastInsertRowid);
  },

  update(id, fields) {
    const existing = Book.getById(id);
    if (!existing) return null;

    const merged = { ...existing, ...fields, updatedAt: new Date().toISOString() };

    // node:sqlite throws on extra object keys that aren't referenced in the
    // query, so build a params object with exactly the keys the SQL needs.
    const params = {
      title: merged.title,
      author: merged.author,
      isbn: merged.isbn ?? null,
      publishedYear: merged.publishedYear ?? null,
      genre: merged.genre ?? null,
      price: merged.price ?? null,
      updatedAt: merged.updatedAt,
      id,
    };

    db.prepare(`
      UPDATE books
      SET title = @title,
          author = @author,
          isbn = @isbn,
          publishedYear = @publishedYear,
          genre = @genre,
          price = @price,
          updatedAt = @updatedAt
      WHERE id = @id
    `).run(params);

    return Book.getById(id);
  },

  remove(id) {
    const info = db.prepare("DELETE FROM books WHERE id = ?").run(id);
    return info.changes > 0;
  },
};

module.exports = Book;
