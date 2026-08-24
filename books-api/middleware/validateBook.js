// middleware/validateBook.js
// Lightweight, dependency-free validation for book payloads.
// `isUpdate = true` allows partial bodies (PATCH-style updates).

function validateBook({ isUpdate = false } = {}) {
  return (req, res, next) => {
    const errors = [];
    const body = req.body || {};
    const { title, author, isbn, publishedYear, genre, price } = body;

    const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

    // Required fields (only enforced fully on create)
    if (!isUpdate || has("title")) {
      if (!title || typeof title !== "string" || !title.trim()) {
        errors.push("title is required and must be a non-empty string");
      }
    }

    if (!isUpdate || has("author")) {
      if (!author || typeof author !== "string" || !author.trim()) {
        errors.push("author is required and must be a non-empty string");
      }
    }

    // Optional fields, but must be the right type/shape if provided
    if (has("isbn") && isbn !== null && typeof isbn !== "string") {
      errors.push("isbn must be a string");
    }

    if (has("publishedYear") && publishedYear !== null) {
      const year = Number(publishedYear);
      if (!Number.isInteger(year) || year < 1000 || year > new Date().getFullYear() + 1) {
        errors.push("publishedYear must be a valid 4-digit year");
      }
    }

    if (has("genre") && genre !== null && typeof genre !== "string") {
      errors.push("genre must be a string");
    }

    if (has("price") && price !== null) {
      const p = Number(price);
      if (Number.isNaN(p) || p < 0) {
        errors.push("price must be a non-negative number");
      }
    }

    if (isUpdate && Object.keys(body).length === 0) {
      errors.push("request body cannot be empty for an update");
    }

    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    next();
  };
}

module.exports = validateBook;
