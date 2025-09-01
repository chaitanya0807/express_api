const express = require("express");
const app = express();

app.use(express.json());

//  In-memory "database" 
let books = {};
let bookIdCounter = 1;

//  Middleware: log request time 
function logTime(req, res, next) {
  const now = new Date();
  console.log(`current time [${now.toISOString()}] | method: ${req.method} | url: ${req.url}`);
  next();
}

//  Middleware: validate book body 
function validateBook(req, res, next) {
  const { title, author, year } = req.body;
  if (!title || !author || !year) {
    return res.status(400).json({ error: "title, author, and year are required" });
  }
  next();
}

app.use(logTime); // apply middleware to ALL routes

//  Create a Book 
app.post("/books", validateBook, (req, res) => {
  const { title, author, year } = req.body;
  const newBook = { id: bookIdCounter++, title, author, year };
  books[newBook.id] = newBook;
  res.status(201).json(newBook);
});

//  Read All Books 
app.get("/books", (req, res) => {
  res.json(Object.values(books));
});

// Read a Single Book 
app.get("/books/:id", (req, res) => {
  const book = books[req.params.id];
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }
  res.json(book);
});

// Update a Book (Full Replace) 
app.put("/books/:id", validateBook, (req, res) => {
  if (!books[req.params.id]) {
    return res.status(404).json({ error: "Book not found" });
  }
  const { title, author, year } = req.body;
  const updatedBook = { id: parseInt(req.params.id), title, author, year };
  books[req.params.id] = updatedBook;
  res.json(updatedBook);
});

// Partial Update (PATCH) 
app.patch("/books/:id", (req, res) => {
  const book = books[req.params.id];
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }
  const { title, author, year } = req.body;
  if (title !== undefined) book.title = title;
  if (author !== undefined) book.author = author;
  if (year !== undefined) book.year = year;
  res.json(book);
});

//  Delete a Book 
app.delete("/books/:id", (req, res) => {
  const book = books[req.params.id];
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }
  delete books[req.params.id];
  res.json({ message: "Book deleted", book });
});

//  Start Server 
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
