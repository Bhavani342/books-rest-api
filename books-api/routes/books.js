// routes/books.js
// All /api/books endpoints live here.

const express = require("express");
const router = express.Router();
const Book = require("../models/Book");
const validateBook = require("../middleware/validateBook");

// Helper to catch sync/async errors and forward to the error handler
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// -----------------------------------------------------------------
// POST /api/books - create a new book
// -----------------------------------------------------------------
router.post(
  "/",
  validateBook(),
  asyncHandler(async (req, res) => {
    try {
      const book = Book.create(req.body);
      res.status(201).json({ success: true, data: book });
    } catch (err) {
      if (err.message && err.message.includes("UNIQUE constraint failed")) {
        return res.status(409).json({ success: false, error: "A book with this ISBN already exists" });
      }
      throw err;
    }
  })
);

// -----------------------------------------------------------------
// GET /api/books - list all books (supports ?genre= filter)
// -----------------------------------------------------------------
router.get(
  "/",
  asyncHandler(async (req, res) => {
    let books = Book.getAll();
    const { genre } = req.query;
    if (genre) {
      books = books.filter(
        (b) => (b.genre || "").toLowerCase() === String(genre).toLowerCase()
      );
    }
    res.status(200).json({ success: true, count: books.length, data: books });
  })
);

// -----------------------------------------------------------------
// GET /api/books/:id - get a single book
// -----------------------------------------------------------------
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ success: false, error: "id must be an integer" });
    }
    const book = Book.getById(id);
    if (!book) {
      return res.status(404).json({ success: false, error: `Book with id ${id} not found` });
    }
    res.status(200).json({ success: true, data: book });
  })
);

// -----------------------------------------------------------------
// PUT/PATCH /api/books/:id - update a book (partial updates allowed)
// -----------------------------------------------------------------
router.put("/:id", validateBook({ isUpdate: true }), asyncHandler(updateHandler));
router.patch("/:id", validateBook({ isUpdate: true }), asyncHandler(updateHandler));

async function updateHandler(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ success: false, error: "id must be an integer" });
  }
  const updated = Book.update(id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, error: `Book with id ${id} not found` });
  }
  res.status(200).json({ success: true, data: updated });
}

// -----------------------------------------------------------------
// DELETE /api/books/:id - delete a book
// -----------------------------------------------------------------
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ success: false, error: "id must be an integer" });
    }
    const deleted = Book.remove(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: `Book with id ${id} not found` });
    }
    res.status(200).json({ success: true, message: `Book with id ${id} deleted` });
  })
);

module.exports = router;
