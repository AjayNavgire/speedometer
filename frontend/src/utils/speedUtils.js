
import config from '../constants/config';

const { SPEED_MIN, SPEED_MAX, SPEED_ZONES } = config;
const SWEEP_DEGREES = 260; // total arc the gauge needle sweeps
const START_ANGLE   = -220; // degrees at speed = 0

/**
 * Map a speed value to a needle angle in degrees.
 * @param {number} speed - km/h
 * @returns {number} - angle in degrees
 */
export function speedToAngle(speed) {
  const clamped = Math.max(SPEED_MIN, Math.min(speed, SPEED_MAX));
  return START_ANGLE + (clamped / SPEED_MAX) * SWEEP_DEGREES;
}

/**
 * Determine the colour zone for a given speed.
 * @param {number|null} speed
 * @returns {{ color: string, label: string }}
 */
export function getSpeedZone(speed) {
  if (speed === null || speed === undefined) {
    return { color: '#3a6070', label: '—' };
  }
  if (speed < SPEED_ZONES.SAFE.max)    return SPEED_ZONES.SAFE;
  if (speed < SPEED_ZONES.CAUTION.max) return SPEED_ZONES.CAUTION;
  return SPEED_ZONES.DANGER;
}

/**
 * Compute min / max / avg from an array of reading objects.
 * @param {Array<{ speed_kmh: string|number }>} readings
 * @returns {{ min: string, max: string, avg: string }}
 */
export function computeStats(readings) {
  if (!readings.length) return { min: '0.0', max: '0.0', avg: '0.0' };

  const speeds = readings.map(r => parseFloat(r.speed_kmh));
  const min = Math.min(...speeds);
  const max = Math.max(...speeds);
  const avg = speeds.reduce((a, b) => a + b, 0) / speeds.length;

  return {
    min: min.toFixed(1),
    max: max.toFixed(1),
    avg: avg.toFixed(1),
  };
}

/**
 * Format a UTC timestamp string to HH:MM:SS (local time).
 * @param {string} isoString
 * @returns {string}
 */
export function formatTime(isoString) {
  return new Date(isoString).toLocaleTimeString('en-GB', { hour12: false });
}

/**
 * Append a new reading to the history array and enforce the
 * sliding-window cap. Returns a new array (immutable update).
 *
 * @param {Array}  prev      - existing readings
 * @param {object} reading   - new reading from WebSocket
 * @param {number} maxLength - sliding window size
 * @returns {Array}
 */
export function appendReading(prev, reading, maxLength) {
  const next = [...prev, reading];
  return next.length > maxLength ? next.slice(next.length - maxLength) : next;
}
