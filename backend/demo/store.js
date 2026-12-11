const bcrypt = require('bcryptjs');
const { randomBytes } = require('crypto');

const id = () => randomBytes(12).toString('hex');
const date = () => new Date().toISOString();
const users = [
  { _id: id(), name: 'Library Admin', email: 'admin@library.com', password: bcrypt.hashSync('Admin@123', 10), role: 'admin', createdAt: date() },
  { _id: id(), name: 'Aarav Sharma', email: 'aarav.student@example.com', password: bcrypt.hashSync('Student@123', 10), role: 'student', createdAt: date() },
  { _id: id(), name: 'Maya Patel', email: 'maya.student@example.com', password: bcrypt.hashSync('Student@123', 10), role: 'student', createdAt: date() }
];
const seed = [
  ['The Left Hand of Darkness','Ursula K. Le Guin','Fiction','9780441478125',4],['Dune','Frank Herbert','Science Fiction','9780441013593',3],['The Hobbit','J.R.R. Tolkien','Fantasy','9780547928227',0],['Pride and Prejudice','Jane Austen','Classic','9780141439518',2],['Clean Code','Robert C. Martin','Technology','9780132350884',3],['Atomic Habits','James Clear','Self Help','9780735211292',5],['Sapiens','Yuval Noah Harari','History','9780062316097',1],['The Design of Everyday Things','Don Norman','Design','9780465050659',2],['The Alchemist','Paulo Coelho','Fiction','9780062315007',0],['A Brief History of Time','Stephen Hawking','Science','9780553380163',2],['The Pragmatic Programmer','David Thomas','Technology','9780135957059',1],['Educated','Tara Westover','Memoir','9780399590504',2],['The Martian','Andy Weir','Science Fiction','9780553418026',3],['The Odyssey','Homer','Classic','9780140268867',1],['Deep Work','Cal Newport','Self Help','9781455586691',2]
];
const books = seed.map(([title,author,category,isbn,copies]) => ({ _id: id(), title, author, category, isbn, copies, availableCopies: copies, description: `A recommended ${category.toLowerCase()} title for the campus library.`, createdAt: date(), updatedAt: date() }));
const requests = [
  { _id:id(), student:users[1]._id, book:books[0]._id, status:'pending', createdAt:date(), updatedAt:date() },
  { _id:id(), student:users[2]._id, book:books[1]._id, status:'approved', issuedAt:date(), dueDate:new Date(Date.now()+14*86400000).toISOString(), createdAt:date(), updatedAt:date() },
  { _id:id(), student:users[1]._id, book:books[2]._id, status:'rejected', createdAt:date(), updatedAt:date() }
];
books[1].availableCopies = Math.max(0, books[1].availableCopies - 1);
const store = { users, books, requests, id, date, enabled: process.env.DEMO_MODE === 'true', publicUser: (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role }), book: (b) => b ? { ...b } : null, request: (r) => r ? { ...r, book: books.find(b => b._id === r.book) || null, student: (() => { const u=users.find(x=>x._id===r.student); return u ? { _id:u._id, name:u.name, email:u.email } : null; })() } : null };
module.exports = store;
