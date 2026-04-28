
const Reading         = require('../models/Reading');
const { AppError }    = require('../utils/AppError');

const MAX_QUERY_LIMIT = 300;   // hard cap — prevents accidental full-table scans
const MAX_SPEED_KMH   = 200;   // reject obviously invalid sensor readings

class ReadingService {
  /**
   * Return recent readings.
   * @param {number|string} limit - Requested limit (may be a string from query param)
   */
  static async getRecent(limit) {
    const parsed = parseInt(limit) || 60;

    if (parsed < 1) {
      throw new AppError('limit must be at least 1', 400);
    }

    const capped = Math.min(parsed, MAX_QUERY_LIMIT);
    return Reading.findRecent(capped);
  }

  /**
   * Validate and persist a single speed reading.
   * @param {{ speed_kmh: number|string, sensor_id?: string }} body
   */
  static async create(body) {
    const {speed_kmh, sensor_id} = body; // destructure to trigger undefined check before parsing
    const speed = parseFloat(speed_kmh);

    if (speed_kmh == null || isNaN(speed)) {
      throw new AppError('speed_kmh is required and must be a number', 400);
    }
    if (speed < 0) {
      throw new AppError('speed_kmh cannot be negative', 400);
    }
    if (speed > MAX_SPEED_KMH) {
      throw new AppError(`speed_kmh exceeds the maximum allowed value (${MAX_SPEED_KMH})`, 400);
    }

    return Reading.create({
      speed_kmh: parseFloat(speed.toFixed(2)),
      sensor_id: sensor_id || 'sensor-01',
    });
  }

  /**
   * Retrieve aggregate statistics for a time window.
   * @param {number|string} seconds
   */
  static async getStats(seconds) {
    const parsed = parseInt(seconds) || 60;
    if (parsed < 1 || parsed > 86400) {
      throw new AppError('seconds must be between 1 and 86400', 400);
    }
    return Reading.getStats(parsed);
  }
}

module.exports = ReadingService;
