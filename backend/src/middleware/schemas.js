/**
 * middleware/schemas.js
 * Each schema is a function that receives the request body
 */

const MAX_SPEED = 500;

const createReadingSchema = (body) => {
  const speed = parseFloat(body?.speed_kmh);

  if (body?.speed_kmh == null || isNaN(speed)) {
    return { error: 'speed_kmh is required and must be a number' };
  }
  if (speed < 0) {
    return { error: 'speed_kmh cannot be negative' };
  }
  if (speed > MAX_SPEED) {
    return { error: `speed_kmh exceeds the maximum allowed value (${MAX_SPEED})` };
  }
  if (body.sensor_id && typeof body.sensor_id !== 'string') {
    return { error: 'sensor_id must be a string' };
  }
  return { error: null };
};

module.exports = { createReadingSchema };
