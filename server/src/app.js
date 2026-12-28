const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const pool = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const AppError = require('./utils/errors');

const app = express();
app.use(helmet());
app.use(cors({ origin: env.clientOrigin }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok' });
});
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/readings', require('./routes/readingRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));

app.use(() => { throw new AppError(404, 'NOT_FOUND', 'Route not found'); });
app.use(errorHandler);

module.exports = app;
