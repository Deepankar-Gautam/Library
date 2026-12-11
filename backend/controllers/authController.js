const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const demo = require('../demo/store');

function publicUser(user) { return { id: user._id, name: user.name, email: user.email, role: user.role }; }

async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) return res.status(400).json({ message: 'Name, email and a password of at least 6 characters are required' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'A valid email address is required' });
  const normalized = email.toLowerCase().trim();
  if (demo.enabled) {
    if (demo.users.some((u) => u.email === normalized)) return res.status(409).json({ message: 'Email is already registered' });
    const user = { _id: demo.id(), name, email: normalized, password: await bcrypt.hash(password, 10), role: 'student', createdAt: demo.date() }; demo.users.push(user);
    return res.status(201).json({ user: demo.publicUser(user) });
  }
  if (await User.findOne({ email: normalized })) return res.status(409).json({ message: 'Email is already registered' });
  // bcrypt hashes passwords with a work factor so plaintext is never stored.
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email: normalized, password: hashedPassword, role: 'student' });
  res.status(201).json({ user: publicUser(user) });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'A valid email address is required' });
  if (demo.enabled) {
    const user = demo.users.find((u) => u.email === email.toLowerCase().trim());
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password' });
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
    return res.json({ token, user: demo.publicUser(user) });
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password' });
  // JWT carries only the identity and role; the secret signs it for verification.
  const token = jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
  res.json({ token, user: publicUser(user) });
}

async function me(req, res) { res.json({ user: publicUser(req.user) }); }

module.exports = { register, login, me, publicUser };
