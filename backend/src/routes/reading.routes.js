/**
 * routes/reading.routes.js
 * ------------------------
 * Defines all routes for the /api/readings resource.
 * Routes only map HTTP method + path to a controller handler.
 * No logic here.
 */

const { Router }                               = require('express');
const { getReadings, createReading, getStats } = require('../controllers/readingController');
const validate                                 = require('../middleware/validate');
const { createReadingSchema }                  = require('../middleware/schemas');

const router = Router();

// GET  /api/readings?limit=60       → recent readings list
router.get('/', getReadings);

// GET  /api/readings/stats?seconds=60  → aggregate stats
router.get('/stats', getStats);

// POST /api/readings                → manually insert a reading
router.post('/', validate(createReadingSchema), createReading);

module.exports = router;
