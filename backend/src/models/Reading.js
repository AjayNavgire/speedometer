
const { pool } = require('../config/db');

class Reading {
  /**
   * Fetch the latest `limit` readings ordered oldest → newest
   * so the chart renders left-to-right chronologically.
   *
   * @param {number} limit - Maximum rows to return (capped by controller)
   * @returns {Promise<Array>}
   */
  static async findRecent(limit) {
    const sql = `
      SELECT id, speed_kmh, recorded_at, sensor_id, unit
        FROM speed_readings
       ORDER BY recorded_at DESC
       LIMIT $1
    `;
    const { rows } = await pool.query(sql, [limit]);
    return rows.reverse(); // oldest first for chart rendering
  }

  /**
   * Insert one speed reading and return the created row.
   *
   * @param {object} data
   * @param {number} data.speed_kmh
   * @param {string} [data.sensor_id='sensor-01']
   * @returns {Promise<object>} The inserted row
   */
  static async create({ speed_kmh, sensor_id = 'sensor-01' }) {
    const sql = `
      INSERT INTO speed_readings (speed_kmh, sensor_id)
      VALUES ($1, $2)
      RETURNING id, speed_kmh, recorded_at, sensor_id, unit
    `;
    const { rows } = await pool.query(sql, [speed_kmh, sensor_id]);
    return rows[0];
  }

  /**
   * Aggregate stats for a time window (last N seconds).
   *
   * @param {number} seconds
   * @returns {Promise<object>} { min, max, avg, count }
   */
  static async getStats(seconds = 60) {
    const sql = `
      SELECT
        MIN(speed_kmh)::numeric(6,2)  AS min,
        MAX(speed_kmh)::numeric(6,2)  AS max,
        AVG(speed_kmh)::numeric(6,2)  AS avg,
        COUNT(*)::int                  AS count
      FROM speed_readings
      WHERE recorded_at >= NOW() - ($1 || ' seconds')::interval
    `;
    const { rows } = await pool.query(sql, [seconds]);
    return rows[0];
  }
}

module.exports = Reading;
