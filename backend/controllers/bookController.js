const Book = require('../models/Book');
const Request = require('../models/Request');
const demo = require('../demo/store');

function cleanBookBody(body) {
  const result = {};
  ['title', 'author', 'category', 'isbn', 'description'].forEach((field) => { if (body[field] !== undefined) result[field] = body[field]; });
  if (body.copies !== undefined) result.copies = Number(body.copies);
  return result;
}

async function listBooks(req, res) {
  if (demo.enabled) {
    let rows = demo.books.filter((b) => (!req.query.search || `${b.title} ${b.author} ${b.isbn}`.toLowerCase().includes(req.query.search.toLowerCase())) && (!req.query.category || b.category === req.query.category) && (req.query.availability !== 'available' || b.availableCopies > 0) && (req.query.availability !== 'unavailable' || b.availableCopies === 0));
    if (req.query.sort === 'newest') rows = rows.sort((a,b) => b.createdAt.localeCompare(a.createdAt)); else if (req.query.sort === 'availability') rows = rows.sort((a,b) => b.availableCopies-a.availableCopies); else rows = rows.sort((a,b) => a.title.localeCompare(b.title));
    return res.json({ books: rows.map(demo.book) });
  }
  const filter = {};
  if (req.query.search) { const q = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); filter.$or = [{ title: new RegExp(q, 'i') }, { author: new RegExp(q, 'i') }, { isbn: new RegExp(q, 'i') }]; }
  if (req.query.category) filter.category = req.query.category;
  if (req.query.availability === 'available') filter.availableCopies = { $gt: 0 };
  if (req.query.availability === 'unavailable') filter.availableCopies = 0;
  const sort = ({ title: { title: 1 }, newest: { createdAt: -1 }, oldest: { createdAt: 1 }, availability: { availableCopies: -1 } })[req.query.sort] || { title: 1 };
  res.json({ books: await Book.find(filter).sort(sort) });
}
async function categories(req, res) { res.json({ categories: demo.enabled ? [...new Set(demo.books.map(b=>b.category))] : await Book.distinct('category') }); }
async function getBook(req, res) {
  if (demo.enabled) { const book=demo.books.find(b=>b._id===req.params.id); return book ? res.json({book:demo.book(book)}) : res.status(404).json({message:'Book not found'}); }
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json({ book });
}
async function createBook(req, res) {
  const { title, author, category, copies } = req.body;
  if (!title || !author || !category || copies === undefined) return res.status(400).json({ message: 'Title, author, category and copies are required' });
  const count = Number(copies);
  if (!Number.isInteger(count) || count < 0) return res.status(400).json({ message: 'Copies must be a non-negative integer' });
  if (demo.enabled) { if (req.body.isbn && demo.books.some(b=>b.isbn===req.body.isbn)) return res.status(409).json({message:'A record with that value already exists'}); const book={_id:demo.id(),...cleanBookBody(req.body),copies:count,availableCopies:count,createdAt:demo.date(),updatedAt:demo.date()};demo.books.push(book);return res.status(201).json({book:demo.book(book)}); }
  const book = await Book.create({ ...cleanBookBody(req.body), copies: count, availableCopies: count });
  res.status(201).json({ book });
}
async function updateBook(req, res) {
  if (demo.enabled) { const b=demo.books.find(x=>x._id===req.params.id);if(!b)return res.status(404).json({message:'Book not found'});const update=cleanBookBody(req.body);if(update.isbn&&demo.books.some(x=>x._id!==b._id&&x.isbn===update.isbn))return res.status(409).json({message:'A record with that value already exists'});if(update.copies!==undefined){if(!Number.isInteger(update.copies)||update.copies<0)return res.status(400).json({message:'Copies must be a non-negative integer'});const issued=b.copies-b.availableCopies;if(update.copies<issued)return res.status(400).json({message:'Copies cannot be less than currently issued copies'});b.availableCopies=update.copies-issued;}Object.assign(b,update,{updatedAt:demo.date()});return res.json({book:demo.book(b)}); }
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  const update = cleanBookBody(req.body);
  if (update.copies !== undefined) {
    if (!Number.isInteger(update.copies) || update.copies < 0) return res.status(400).json({ message: 'Copies must be a non-negative integer' });
    const borrowed = book.copies - book.availableCopies;
    if (update.copies < borrowed) return res.status(400).json({ message: 'Copies cannot be less than currently borrowed copies' });
    update.availableCopies = update.copies - borrowed;
  }
  if (req.body.availableCopies !== undefined) {
    const available = Number(req.body.availableCopies);
    if (!Number.isInteger(available) || available < 0 || available > (update.copies ?? book.copies)) return res.status(400).json({ message: 'Available copies must be between zero and total copies' });
    const issued = book.copies - book.availableCopies;
    if (available !== (update.copies ?? book.copies) - issued) return res.status(400).json({ message: 'Available copies are managed by issue and return actions' });
  }
  Object.assign(book, update); await book.save(); res.json({ book });
}
async function updateCopies(req, res) {
  const copies = Number(req.body.copies);
  if (!Number.isInteger(copies) || copies < 0) return res.status(400).json({ message: 'Copies must be a non-negative integer' });
  if (demo.enabled) { const b=demo.books.find(x=>x._id===req.params.id);if(!b)return res.status(404).json({message:'Book not found'});const issued=b.copies-b.availableCopies;if(copies<issued)return res.status(400).json({message:'Copies cannot be less than issued copies'});b.copies=copies;b.availableCopies=copies-issued;return res.json({book:demo.book(b)}); }
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  const issued = book.copies - book.availableCopies;
  if (copies < issued) return res.status(400).json({ message: 'Copies cannot be less than currently approved or issued copies' });
  book.copies = copies; book.availableCopies = copies - issued; await book.save();
  res.json({ book });
}
async function deleteBook(req, res) {
  if (demo.enabled) { const i=demo.books.findIndex(x=>x._id===req.params.id);if(i<0)return res.status(404).json({message:'Book not found'});demo.books.splice(i,1);for(let n=demo.requests.length-1;n>=0;n--)if(demo.requests[n].book===req.params.id)demo.requests.splice(n,1);return res.json({message:'Book deleted'}); }
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  await Request.deleteMany({ book: book._id }); await book.deleteOne(); res.json({ message: 'Book deleted' });
}

module.exports = { listBooks, categories, getBook, createBook, updateBook, updateCopies, deleteBook };
