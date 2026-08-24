# Books REST API

A simple CRUD REST API for managing a collection of books, built with **Node.js + Express** and a local **SQLite** database using Node's **built-in `node:sqlite` module** (no native compilation, no Python/build tools needed — unlike `better-sqlite3`). No external database server required — the database is a single file (`books.db`) created automatically on first run.

## Tech Stack

- Node.js (**v22.5.0 or newer required** — for the built-in `node:sqlite` module) + Express
- SQLite (`node:sqlite`, built into Node.js core)
- dotenv, cors, morgan

> **Why `node:sqlite` instead of `better-sqlite3`?** `better-sqlite3` requires native compilation (`node-gyp`), which needs Python + C++ build tools installed on your machine — a common source of `npm install` failures on Windows. `node:sqlite` ships inside Node.js itself, so `npm install` never has to compile anything.

## Project Structure

```
books-api/
├── server.js                          # App entry point, middleware, error handling
├── db.js                              # SQLite connection + table schema
├── models/
│   └── Book.js                        # Data-access layer (all SQL lives here)
├── middleware/
│   └── validateBook.js                # Request body validation
├── routes/
│   └── books.js                       # /api/books route handlers
├── Books-API.postman_collection.json  # Importable Postman collection
├── .env.example
└── .gitignore
```

## Setup & Run Locally

```bash
# 0. Check your Node version (must be v22.5.0+) — node:sqlite needs it
node --version

# 1. Clone the repo
git clone <your-repo-url>
cd books-api

# 2. Install dependencies
npm install

# 3. (optional) copy the env file - defaults work fine as-is
cp .env.example .env

# 4. Start the server
npm start
# or, for auto-restart on changes during development:
npm run dev
```

The API will be running at `http://localhost:5000`. A `books.db` SQLite file is created automatically the first time you start the server — no manual DB setup required.

## Endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint          | Description                                  | Success Status |
|--------|-------------------|-----------------------------------------------|-----------------|
| GET    | `/`               | API info / list of available endpoints        | 200             |
| POST   | `/api/books`      | Create a new book                              | 201             |
| GET    | `/api/books`      | Get all books (optional `?genre=` filter)      | 200             |
| GET    | `/api/books/:id`  | Get a single book by id                        | 200             |
| PUT    | `/api/books/:id`  | Update a book (full or partial body accepted)  | 200             |
| PATCH  | `/api/books/:id`  | Partially update a book                        | 200             |
| DELETE | `/api/books/:id`  | Delete a book                                  | 200             |

### Book fields

| Field           | Type    | Required | Notes                              |
|-----------------|---------|----------|-------------------------------------|
| `title`         | string  | yes      | Non-empty                           |
| `author`        | string  | yes      | Non-empty                           |
| `isbn`          | string  | no       | Must be unique if provided          |
| `publishedYear` | integer | no       | 4-digit year                        |
| `genre`         | string  | no       |                                      |
| `price`         | number  | no       | Must be ≥ 0                         |

### Example: Create a book

**Request**
```http
POST /api/books
Content-Type: application/json

{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "9780132350884",
  "publishedYear": 2008,
  "genre": "Programming",
  "price": 34.99
}
```

**Response — 201 Created**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "isbn": "9780132350884",
    "publishedYear": 2008,
    "genre": "Programming",
    "price": 34.99,
    "createdAt": "2026-08-24 08:49:03",
    "updatedAt": "2026-08-24 08:49:03"
  }
}
```

## Error Handling & Status Codes

| Status | When it happens                                              |
|--------|----------------------------------------------------------------|
| 200    | Successful GET / PUT / PATCH / DELETE                          |
| 201    | Book created successfully                                      |
| 400    | Validation failed, malformed JSON, or invalid `id` param        |
| 404    | Book (or route) not found                                      |
| 409    | Duplicate `isbn` (unique constraint)                            |
| 500    | Unexpected server error                                        |

All responses follow a consistent JSON shape:

```json
{ "success": true,  "data": { ... } }
{ "success": false, "error": "message" }
{ "success": false, "errors": ["message 1", "message 2"] }
```

## Testing the API

A ready-to-import Postman collection is included: **`Books-API.postman_collection.json`**.

1. Open Postman → **Import** → select the file.
2. Make sure the server is running (`npm start`).
3. Run requests in order: Create → Get All → Get One → Update (PATCH/PUT) → Delete.
4. A couple of intentional error-case requests are included (missing title, unknown id) to demonstrate validation and 404 handling.

You can also test with `curl`, e.g.:

```bash
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Clean Code","author":"Robert C. Martin"}'

curl http://localhost:5000/api/books
```

## How to Submit This on GitHub

1. **Create a new repository** on GitHub (e.g. `books-rest-api`) — don't initialize it with a README, since you already have one locally.
2. From inside the `books-api` project folder, initialize git and make your first commit:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Books REST API with full CRUD"
   ```
3. Connect your local repo to the GitHub repo and push:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/books-rest-api.git
   git push -u origin main
   ```
4. Double-check `.gitignore` is doing its job — `node_modules/`, `.env`, and the generated `books.db` file should **not** appear in your GitHub repo (only the code, README, and Postman collection should).
5. On the GitHub repo page, confirm `README.md` renders on the main page, and that `Books-API.postman_collection.json` is visible in the file list — that's what you'll link in your submission.
6. Submit the repo URL (e.g. `https://github.com/<your-username>/books-rest-api`) — the Postman collection lives inside the repo, so no separate upload is needed unless asked for a direct file link.

## Notes

- Uses SQLite so the grader can clone and run it with zero external setup (no MongoDB/Postgres server, and no native build tools, to install or configure).
- All database access is isolated in `models/Book.js`, so swapping SQLite for another database later only requires changing that one file.
- You'll see `ExperimentalWarning: SQLite is an experimental feature` in the console on startup — that's expected and harmless; it's just Node.js flagging that `node:sqlite` is a newer built-in API.
