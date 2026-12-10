const Book = require('../models/Book');
const Request = require('../models/Request');

function cleanBookBody(body) {
  const result = {};
  ['title', 'author', 'category', 'isbn', 'description'].forEach((field) => { if (body[field] !== undefined) result[field] = body[field]; });
  if (body.copies !== undefined) result.copies = Number(body.copies);
  return result;
}

async function listBooks(req, res) {
  const filter = {};
  if (req.query.search) filter.$or = [{ title: new RegExp(req.query.search, 'i') }, { author: new RegExp(req.query.search, 'i') }];
  if (req.query.category) filter.category = req.query.category;
  res.json({ books: await Book.find(filter).sort({ createdAt: -1 }) });
}
async function getBook(req, res) {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json({ book });
}
async function createBook(req, res) {
  const { title, author, category, copies } = req.body;
  if (!title || !author || !category || copies === undefined) return res.status(400).json({ message: 'Title, author, category and copies are required' });
  const count = Number(copies);
  if (!Number.isInteger(count) || count < 0) return res.status(400).json({ message: 'Copies must be a non-negative integer' });
  const book = await Book.create({ ...cleanBookBody(req.body), copies: count, availableCopies: count });
  res.status(201).json({ book });
}
async function updateBook(req, res) {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  const update = cleanBookBody(req.body);
  if (update.copies !== undefined) {
    if (!Number.isInteger(update.copies) || update.copies < 0) return res.status(400).json({ message: 'Copies must be a non-negative integer' });
    const borrowed = book.copies - book.availableCopies;
    if (update.copies < borrowed) return res.status(400).json({ message: 'Copies cannot be less than currently borrowed copies' });
    update.availableCopies = update.copies - borrowed;
  }
  Object.assign(book, update); await book.save(); res.json({ book });
}
async function updateCopies(req, res) {
  const copies = Number(req.body.copies);
  if (!Number.isInteger(copies) || copies < 0) return res.status(400).json({ message: 'Copies must be a non-negative integer' });
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  const issued = book.copies - book.availableCopies;
  if (copies < issued) return res.status(400).json({ message: 'Copies cannot be less than currently approved or issued copies' });
  book.copies = copies; book.availableCopies = copies - issued; await book.save();
  res.json({ book });
}
async function deleteBook(req, res) {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  await Request.deleteMany({ book: book._id }); await book.deleteOne(); res.json({ message: 'Book deleted' });
}

module.exports = { listBooks, getBook, createBook, updateBook, updateCopies, deleteBook };
