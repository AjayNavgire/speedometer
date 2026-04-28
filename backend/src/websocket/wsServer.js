

const { WebSocketServer } = require('ws');
const logger              = require('../utils/logger');

let wss = null;

/**
 * Attach the WebSocket server to the Node.js http.Server instance.
 * Must be called once, after the HTTP server is created.
 *
 * @param {import('http').Server} httpServer
 */
function initWebSocket(httpServer) {
  wss = new WebSocketServer({ server: httpServer });

  wss.on('connection', (ws) => {
    logger.info(`WS client connected  (total: ${wss.clients.size})`);

    // Confirm connection to the client
    ws.send(JSON.stringify({ type: 'connected', message: 'Real-time stream active' }));

    ws.on('close', () =>
      logger.info(`WS client disconnected (total: ${wss.clients.size})`)
    );
    ws.on('error', (err) =>
      logger.error('WS client error', { message: err.message })
    );
  });

  logger.info('WebSocket server initialised');
}

/**
 * Broadcast a JSON-serialisable payload to every connected client.
 *
 * @param {{ type: string, data: any }} payload
 */
function broadcast(payload) {
  if (!wss) return;
  const message = JSON.stringify(payload);

  wss.clients.forEach(client => {
    if (client.readyState === 1 /* OPEN */) {
      client.send(message);
    }
  });
}

/** Returns the number of currently connected WebSocket clients. */
function getClientCount() {
  return wss ? wss.clients.size : 0;
}

module.exports = { initWebSocket, broadcast, getClientCount };
