

const { Pool, Client } = require('pg');
const { env }          = require('./env');
const logger           = require('../utils/logger');

const connectionConfig = {
  host:     env.DB_HOST,
  port:     env.DB_PORT,
  database: env.DB_NAME,
  user:     env.DB_USER,
  password: env.DB_PASSWORD,
};

// Pool for normal query traffic
const pool = new Pool({
  ...connectionConfig,
  max: env.DB_POOL_MAX,
  idleTimeoutMillis: env.DB_POOL_IDLE_TIMEOUT,
  connectionTimeoutMillis: env.DB_CONNECTION_TIMEOUT,
});

pool.on('error', (err) => {
  logger.error('Unexpected pg pool error', { message: err.message });
});

const listenClient = new Client(connectionConfig);


async function waitUntilReady(retries = 12, delayMs = 2000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await pool.query('SELECT 1');
      logger.info('Database connection established');
      return;
    } catch (err) {
      console.error(err.message)
      logger.warn(`Database not ready — attempt ${attempt}/${retries}. Retrying in ${delayMs}ms…`);
      await new Promise(r => setTimeout(r, delayMs));
    }
  }
  throw new Error('Could not connect to the database after multiple retries.');
}

module.exports = { pool, listenClient, waitUntilReady };
