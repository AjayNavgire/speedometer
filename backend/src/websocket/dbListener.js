
const { listenClient } = require('../config/db');
const { broadcast }    = require('./wsServer');
const logger           = require('../utils/logger');

const CHANNEL = 'speed_update';

async function startListening() {
  await listenClient.connect();
  await listenClient.query(`LISTEN ${CHANNEL}`);
  logger.info(`DB listener active on channel: ${CHANNEL}`);

  listenClient.on('notification', (msg) => {
    try {
      const data = JSON.parse(msg.payload);
      broadcast({ type: 'speed_update', data });
      logger.info(`DB→WS  speed=${data.speed_kmh} km/h  id=${data.id}`);
    } catch (err) {
      logger.error('Failed to parse DB notification', { message: err.message });
    }
  });

  listenClient.on('error', (err) => {
    logger.error('DB listen client error', { message: err.message });
  });
}

module.exports = { startListening };
