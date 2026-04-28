
const express       = require('express');
const cors          = require('cors');
const { env }       = require('./config/env');
const requestLogger = require('./middleware/requestLogger');
const errorHandler  = require('./middleware/errorHandler');
const notFound      = require('./middleware/notFound');

// ── Route groups
const healthRoutes  = require('./routes/health.routes');
const readingRoutes = require('./routes/reading.routes');

const app = express();

// ── Global middleware
app.use(cors({ origin: env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(requestLogger);

// ── Route mounting 
app.use('/health',       healthRoutes);
app.use('/api/readings', readingRoutes);

// ── 404 & error handlers 
app.use(notFound);
app.use(errorHandler);

module.exports = app;
