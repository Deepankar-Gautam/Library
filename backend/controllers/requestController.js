const Request = require('../models/Request');
const Book = require('../models/Book');

async function createRequest(req, res) {
  const { bookId } = req.body;
  if (!bookId) return res.status(400).json({ message: 'bookId is required' });
  const book = await Book.findById(bookId); if (!book) return res.status(404).json({ message: 'Book not found' });
  if (book.availableCopies < 1) return res.status(409).json({ message: 'No copies are available' });
  if (await Request.findOne({ student: req.user._id, book: bookId, status: 'pending' })) return res.status(409).json({ message: 'You already have a pending request for this book' });
  const request = await Request.create({ student: req.user._id, book: bookId });
  await request.populate('book'); res.status(201).json({ request });
}
async function myRequests(req, res) { res.json({ requests: await Request.find({ student: req.user._id }).populate('book').sort({ createdAt: -1 }) }); }
async function allRequests(req, res) {
  const filter = req.query.status ? { status: req.query.status } : {};
  if (req.query.status && !['pending', 'approved', 'rejected'].includes(req.query.status)) return res.status(400).json({ message: 'Invalid status' });
  res.json({ requests: await Request.find(filter).populate('book').populate('student', 'name email').sort({ createdAt: -1 }) });
}
async function updateRequest(req, res) {
  const { status } = req.body; if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Status must be approved or rejected' });
  const request = await Request.findById(req.params.id).populate('book'); if (!request) return res.status(404).json({ message: 'Request not found' });
  if (request.status !== 'pending') return res.status(409).json({ message: 'Finalized requests cannot be changed' });
  if (status === 'approved') {
    const book = await Book.findOneAndUpdate({ _id: request.book._id, availableCopies: { $gt: 0 } }, { $inc: { availableCopies: -1 } }, { new: true });
    if (!book) return res.status(409).json({ message: 'No copies are available' });
  }
  request.status = status; await request.save(); await request.populate('student', 'name email'); res.json({ request });
}

module.exports = { createRequest, myRequests, allRequests, updateRequest };
