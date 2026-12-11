const Request = require('../models/Request');
const Book = require('../models/Book');
const User = require('../models/User');

const ISSUE_DAYS = 14;
async function createRequest(req, res) {
  const { bookId } = req.body;
  if (!bookId) return res.status(400).json({ message: 'bookId is required' });
  const book = await Book.findById(bookId);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  if (!book.availableCopies) return res.status(409).json({ message: 'No copies are available' });
  if (await Request.exists({ student: req.user._id, book: bookId, status: { $in: ['pending', 'approved'] } })) return res.status(409).json({ message: 'You already have a pending request or an issued copy of this book' });
  const request = await Request.create({ student: req.user._id, book: bookId });
  await request.populate('book'); res.status(201).json({ request });
}
async function myRequests(req, res) { res.json({ requests: await Request.find({ student: req.user._id }).populate('book').sort({ createdAt: -1 }) }); }
async function allRequests(req, res) {
  const filter = {};
  if (req.query.status) { if (!['pending', 'approved', 'rejected', 'returned'].includes(req.query.status)) return res.status(400).json({ message: 'Invalid status' }); filter.status = req.query.status; }
  const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 200);
  let requests = await Request.find(filter).populate('book').populate('student', 'name email').sort({ createdAt: -1 }).limit(limit);
  if (req.query.search) { const q = req.query.search.toLowerCase(); requests = requests.filter((r) => `${r.student?.name} ${r.student?.email} ${r.book?.title}`.toLowerCase().includes(q)); }
  res.json({ requests, count: requests.length });
}
async function updateRequest(req, res) {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Status must be approved or rejected' });
  const current = await Request.findById(req.params.id);
  if (!current) return res.status(404).json({ message: 'Request not found' });
  if (current.status !== 'pending') return res.status(409).json({ message: 'Only pending requests can be finalized' });
  if (status === 'rejected') {
    const request = await Request.findOneAndUpdate({ _id: current._id, status: 'pending' }, { $set: { status: 'rejected' } }, { new: true }).populate('book').populate('student', 'name email');
    if (!request) return res.status(409).json({ message: 'Request was already finalized' });
    return res.json({ request });
  }
  const book = await Book.findOneAndUpdate({ _id: current.book, availableCopies: { $gt: 0 } }, { $inc: { availableCopies: -1 } }, { new: true });
  if (!book) return res.status(400).json({ message: 'Cannot approve: no copies are available' });
  const updated = await Request.findOneAndUpdate({ _id: current._id, status: 'pending' }, { $set: { status: 'approved', issuedAt: new Date(), dueDate: new Date(Date.now() + ISSUE_DAYS * 86400000) } }, { new: true });
  if (!updated) { await Book.updateOne({ _id: book._id }, { $inc: { availableCopies: 1 } }); return res.status(409).json({ message: 'Request was already finalized' }); }
  await updated.populate('book'); await updated.populate('student', 'name email'); res.json({ request: updated });
}
async function returnRequest(req, res) {
  const request = await Request.findOneAndUpdate({ _id: req.params.id, status: 'approved' }, { $set: { status: 'returned', returnedAt: new Date() } }, { new: true });
  if (!request) return res.status(409).json({ message: 'Only an approved issued request can be returned' });
  const book = await Book.findOneAndUpdate({ _id: request.book, $expr: { $lt: ['$availableCopies', '$copies'] } }, { $inc: { availableCopies: 1 } }, { new: true });
  if (!book) { await Request.updateOne({ _id: request._id, status: 'returned' }, { $set: { status: 'approved' }, $unset: { returnedAt: 1 } }); return res.status(409).json({ message: 'Available copies already equal total copies' }); }
  await request.populate('book'); await request.populate('student', 'name email'); res.json({ request });
}
async function cancelRequest(req, res) {
  const request = await Request.findOneAndDelete({ _id: req.params.id, student: req.user._id, status: 'pending' });
  if (!request) return res.status(404).json({ message: 'Pending request not found for this student' });
  res.json({ message: 'Request cancelled' });
}
async function stats(req, res) {
  const [books, students, pending, rejected, issued, overdue, requested] = await Promise.all([
    Book.find({}, 'copies availableCopies'), User.countDocuments({ role: 'student' }), Request.countDocuments({ status: 'pending' }), Request.countDocuments({ status: 'rejected' }), Request.countDocuments({ status: 'approved' }), Request.countDocuments({ status: 'approved', dueDate: { $lt: new Date() } }),
    Request.aggregate([{ $group: { _id: '$book', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 }])
  ]);
  const topBooks = await Book.find({ _id: { $in: requested.map((x) => x._id) } }, 'title author');
  res.json({ totalBooks: books.length, totalCopies: books.reduce((n, b) => n + b.copies, 0), availableCopies: books.reduce((n, b) => n + b.availableCopies, 0), issuedCopies: books.reduce((n, b) => n + b.copies - b.availableCopies, 0), pendingRequests: pending, approvedIssued: issued, overdueCount: overdue, rejectedCount: rejected, totalStudents: students, mostRequested: requested.map((x) => ({ ...topBooks.find((b) => String(b._id) === String(x._id))?.toObject(), requests: x.count })).filter((x) => x._id) });
}
async function students(req, res) {
  const rows = await User.aggregate([{ $match: { role: 'student' } }, { $lookup: { from: 'requests', let: { studentId: '$_id' }, pipeline: [{ $match: { $expr: { $and: [{ $eq: ['$student', '$$studentId'] }, { $eq: ['$status', 'approved'] }] } } }, { $count: 'count' }], as: 'issued' } }, { $project: { name: 1, email: 1, issuedBooks: { $ifNull: [{ $arrayElemAt: ['$issued.count', 0] }, 0] } } }, { $sort: { name: 1 } }]);
  const q = (req.query.search || '').toLowerCase(); res.json({ students: q ? rows.filter((s) => `${s.name} ${s.email}`.toLowerCase().includes(q)) : rows });
}
module.exports = { createRequest, myRequests, allRequests, updateRequest, returnRequest, cancelRequest, stats, students };
