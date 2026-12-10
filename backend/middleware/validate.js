const mongoose = require('mongoose');

function required(...fields) {
  return (req, res, next) => {
    const missing = fields.filter((field) => req.body[field] === undefined || req.body[field] === null || String(req.body[field]).trim() === '');
    if (missing.length) return res.status(400).json({ message: `Required fields: ${missing.join(', ')}` });
    next();
  };
}

function objectId(param = 'id') {
  return (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params[param])) return res.status(400).json({ message: `Invalid ${param}` });
    next();
  };
}

module.exports = { required, objectId };
