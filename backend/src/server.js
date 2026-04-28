

require('dotenv').config();

const http                = require('http');
const app                 = require('./app');
const { env }             = require('./config/env');
const db                  = require('./config/db');
const logger              = require('./utils/logger');
const { initWebSocket }   = require('./websocket/wsServer');
const { startListening }  = require('./websocket/dbListener');
const SensorService       = require('./services/sensorService');

async function bootstrap() {
  // ── 1. Wait until Postgres is ready (Docker race condition guard)
  await db.waitUntilReady();

  // ── 2. Create HTTP server wrapping the Express app
  const server = http.createServer(app);

  // ── 3. Attach WebSocket server to the same port
  initWebSocket(server);

  // ── 4. Start PostgreSQL LISTEN channel (DB → WebSocket bridge)
  await startListening();

  // ── 5. Start sensor simulator (inserts a row every 1 s)
  SensorService.start();

  // ── 6. Bind port
  server.listen(env.PORT, () => {
    logger.info(`Server running on port ${env.PORT} [${env.NODE_ENV}]`);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => shutdown(server));
  process.on('SIGINT',  () => shutdown(server));
}

async function shutdown(server) {
  logger.info('Shutting down gracefully…');
  SensorService.stop();
  server.close(async () => {
    await db.pool.end();
    process.exit(0);
  });
}

bootstrap().catch(err => {
  console.error('[BOOT] Fatal error:', err);
  process.exit(1);
});