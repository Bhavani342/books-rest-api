// server.js
// Entry point - wires up middleware, routes, and error handling.

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const booksRouter = require("./routes/books");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

// Friendly root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Books REST API is running",
    endpoints: {
      "POST /api/books": "Create a book",
      "GET /api/books": "Get all books (optional ?genre= filter)",
      "GET /api/books/:id": "Get a single book",
      "PUT /api/books/:id": "Replace/update a book",
      "PATCH /api/books/:id": "Partially update a book",
      "DELETE /api/books/:id": "Delete a book",
    },
  });
});

app.use("/api/books", booksRouter);

// 404 handler - anything not matched above
app.use((req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

// Malformed JSON body handler (express.json throws a SyntaxError)
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, error: "Malformed JSON in request body" });
  }
  next(err);
});

// Centralized error handler - catches anything thrown/forwarded via next(err)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Books API listening on http://localhost:${PORT}`);
});

module.exports = app;
