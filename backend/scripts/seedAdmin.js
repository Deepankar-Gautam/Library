require('dotenv').config();
const bcrypt = require('bcryptjs'); const connectDB = require('../config/db'); const User = require('../models/User');
(async () => { await connectDB(); const email = 'admin@library.com'; let user = await User.findOne({ email }); if (!user) user = await User.create({ name: 'Library Admin', email, password: await bcrypt.hash('Admin@123', 10), role: 'admin' }); console.log(`Admin credentials: ${user.email} / Admin@123`); process.exit(0); })().catch((e) => { console.error(e); process.exit(1); });
