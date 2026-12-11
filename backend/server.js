require('dotenv').config();
const express = require('express'); const cors = require('cors');
const connectDB = require('./config/db');
const logger = require('./middleware/logger'); const notFound = require('./middleware/notFound'); const errorHandler = require('./middleware/errorHandler');
const swaggerUi = require('swagger-ui-express'); const openapi = require('./docs/openapi');
const app = express();
const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:3000,http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors({ origin: (origin, callback) => {
  if (!origin || configuredOrigins.includes(origin)) return callback(null, true);
  return callback(new Error('CORS origin not allowed'));
} })); app.use(express.json()); app.use(logger);
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/api-docs.json', (req, res) => res.json(openapi)); app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use('/api/auth', require('./routes/authRoutes')); app.use('/api/books', require('./routes/bookRoutes')); app.use('/api/requests', require('./routes/requestRoutes'));
app.get('/api/admin/stats', require('./middleware/auth').protect, require('./middleware/auth').adminOnly, require('./middleware/asyncHandler')(require('./controllers/requestController').stats));
app.get('/api/admin/students', require('./middleware/auth').protect, require('./middleware/auth').adminOnly, require('./middleware/asyncHandler')(require('./controllers/requestController').students));
app.use(notFound); app.use(errorHandler);
async function start() { if (process.env.DEMO_MODE === 'true') console.log('Demo mode: using temporary in-memory data (changes reset when the service restarts)'); else { await connectDB(); console.log('Database connected'); } const port = process.env.PORT || 5000; return app.listen(port, () => console.log(`Library API listening on port ${port}`)); }
if (require.main === module) start().catch((error) => { console.error('Unable to start server:', error.message); process.exit(1); });
module.exports = { app, start };
