const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  isbn: { type: String, trim: true, sparse: true, unique: true, set: (v) => v ? v.trim() : undefined },
  copies: { type: Number, required: true, min: 0 },
  availableCopies: { type: Number, required: true, min: 0, validate: { validator(v) { return v <= this.copies; }, message: 'Available copies cannot exceed total copies' } },
  description: { type: String, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);
