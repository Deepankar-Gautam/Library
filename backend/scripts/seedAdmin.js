require('dotenv').config();
const bcrypt = require('bcryptjs'); const connectDB = require('../config/db'); const User = require('../models/User'); const Book = require('../models/Book'); const Request = require('../models/Request');
const books = [
  ['The Left Hand of Darkness','Ursula K. Le Guin','Fiction','9780441478125',4],['Dune','Frank Herbert','Science Fiction','9780441013593',3],['The Hobbit','J.R.R. Tolkien','Fantasy','9780547928227',0],['Pride and Prejudice','Jane Austen','Classic','9780141439518',2],['Clean Code','Robert C. Martin','Technology','9780132350884',3],['Atomic Habits','James Clear','Self Help','9780735211292',5],['Sapiens','Yuval Noah Harari','History','9780062316097',1],['The Design of Everyday Things','Don Norman','Design','9780465050659',2],['The Alchemist','Paulo Coelho','Fiction','9780062315007',0],['A Brief History of Time','Stephen Hawking','Science','9780553380163',2],['The Pragmatic Programmer','David Thomas','Technology','9780135957059',1],['Educated','Tara Westover','Memoir','9780399590504',2],['The Martian','Andy Weir','Science Fiction','9780553418026',3],['The Odyssey','Homer','Classic','9780140268867',1],['Deep Work','Cal Newport','Self Help','9781455586691',2]
];
(async () => {
  await connectDB();
  let admin = await User.findOne({ email: 'admin@library.com' }); if (!admin) admin = await User.create({ name: 'Library Admin', email: 'admin@library.com', password: await bcrypt.hash('Admin@123', 10), role: 'admin' });
  const students = [];
  for (const data of [['Aarav Sharma','aarav.student@example.com'],['Maya Patel','maya.student@example.com']]) { let u = await User.findOne({ email: data[1] }); if (!u) u = await User.create({ name: data[0], email: data[1], password: await bcrypt.hash('Student@123', 10), role: 'student' }); students.push(u); }
  const seeded = [];
  for (const [title,author,category,isbn,copies] of books) { let b = await Book.findOne({ isbn }); if (!b) b = await Book.create({ title,author,category,isbn,copies,availableCopies:copies,description:`A recommended ${category.toLowerCase()} title for the campus library.` }); seeded.push(b); }
  if (!await Request.exists({ student: students[0]._id, book: seeded[0]._id })) await Request.create({ student: students[0]._id, book: seeded[0]._id, status: 'pending' });
  if (!await Request.exists({ student: students[1]._id, book: seeded[1]._id })) { await Request.create({ student: students[1]._id, book: seeded[1]._id, status: 'approved', issuedAt: new Date(), dueDate: new Date(Date.now()+14*86400000) }); await Book.updateOne({ _id: seeded[1]._id, availableCopies: { $gt: 0 } }, { $inc: { availableCopies: -1 } }); }
  if (!await Request.exists({ student: students[0]._id, book: seeded[2]._id })) await Request.create({ student: students[0]._id, book: seeded[2]._id, status: 'rejected' });
  console.log('Seed complete: admin@library.com / Admin@123; demo students use Student@123.'); await require('mongoose').disconnect(); process.exit(0);
})().catch(async(e) => { console.error(e); await require('mongoose').disconnect(); process.exit(1); });
