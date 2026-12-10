function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') return res.status(400).json({ message: Object.values(error.errors).map((e) => e.message).join(', ') });
  if (error.code === 11000) return res.status(409).json({ message: 'A record with that value already exists' });
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || 'Server error' });
}

module.exports = errorHandler;
