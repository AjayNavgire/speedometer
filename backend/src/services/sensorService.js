
const { pool }  = require('../config/db');
const logger    = require('../utils/logger');

// ── Physics constants ────────────────────────────────────────────────────────
const MAX_SPEED       = 200;   // km/h — physical upper bound
const ACCEL_MAX       = 8;     // km/h per tick when accelerating
const BRAKE_MAX       = 12;    // km/h per tick when braking
const NOISE_AMPLITUDE = 0.5;   // km/h — sensor jitter

class SensorService {
  constructor() {
    this.timer       = null;
    this.currentSpeed = 0;
    this.targetSpeed  = 60;
  }

  /** Gaussian noise — Box-Muller transform */
  _noise() {
    const u = 1 - Math.random();
    const v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * NOISE_AMPLITUDE;
  }

  /** Physics step: move currentSpeed one tick toward targetSpeed */
  _step() {
    // Randomly shift target every ~10 s
    if (Math.random() < 0.1) {
      this.targetSpeed = Math.floor(Math.random() * MAX_SPEED);
    }

    const delta = this.targetSpeed - this.currentSpeed;
    const step  = delta > 0
      ? Math.min(delta, ACCEL_MAX  * Math.random() + 1)
      : Math.max(delta, -(BRAKE_MAX * Math.random() + 1));

    this.currentSpeed = Math.max(
      0,
      Math.min(MAX_SPEED, this.currentSpeed + step + this._noise())
    );

    return parseFloat(this.currentSpeed.toFixed(2));
  }

  /** Insert a reading; the DB trigger handles the WebSocket push */
  async _tick() {
    const speed = this._step();
    try {
      await pool.query(
        'INSERT INTO speed_readings (speed_kmh, sensor_id) VALUES ($1, $2)',
        [speed, 'sensor-01']
      );
    } catch (err) {
      logger.error('Sensor insert failed', { message: err.message });
    }
  }

  /** Begin emitting sensor data at 1-second intervals */
  start(intervalMs = 1000) {
    if (this.timer) return; // already running
    logger.info('Sensor simulator started');
    // Small warm-up delay so the DB listener is registered first
    setTimeout(() => {
      this.timer = setInterval(() => this._tick(), intervalMs);
    }, 1500);
  }

  /** Stop the simulator (called on graceful shutdown) */
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      logger.info('Sensor simulator stopped');
    }
  }
}

// Export a singleton — only one simulator per process
module.exports = new SensorService();
