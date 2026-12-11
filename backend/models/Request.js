const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'returned'], default: 'pending' },
  issuedAt: { type: Date }, dueDate: { type: Date }, returnedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Request', requestSchema);
