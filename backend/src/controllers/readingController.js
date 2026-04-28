

const ReadingService = require('../services/readingService');

/**
 * GET /api/readings?limit=60
 * Returns recent speed readings (oldest → newest for chart rendering).
 */
const getReadings = async (req, res, next) => {
  try {
    const readings = await ReadingService.getRecent(req.query.limit);
    res.json({ success: true, count: readings.length, data: readings });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/readings
 * Body: { speed_kmh: number, sensor_id?: string }
 * Manually insert a reading (useful for testing / real hardware drivers).
 * The DB trigger fires automatically, pushing via WebSocket.
 */
const createReading = async (req, res, next) => {
  try {
    const reading = await ReadingService.create(req.body);
    res.status(201).json({ success: true, data: reading });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/readings/stats?seconds=60
 * Returns aggregate min / max / avg / count for the requested window.
 */
const getStats = async (req, res, next) => {
  try {
    const stats = await ReadingService.getStats(req.query.seconds);
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
};

module.exports = { getReadings, createReading, getStats };
