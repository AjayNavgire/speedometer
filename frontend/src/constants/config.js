
const config = {
  // Backend REST API base URL
  API_BASE_URL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000',

  // WebSocket URL — connects to the same backend server
  WS_URL: process.env.REACT_APP_WS_URL || 'ws://localhost:4000',

  // How many readings to keep in memory (sliding window)
  MAX_HISTORY: parseInt(process.env.REACT_APP_MAX_HISTORY || '60'),

  // Speedometer display range
  SPEED_MIN: 0,
  SPEED_MAX: 200,

  // Speed zone thresholds (km/h) — used by gauge, chart, and badge
  SPEED_ZONES: {
    SAFE:    { max: 80,  color: '#00e676', label: 'SAFE ZONE'    },
    CAUTION: { max: 130, color: '#ffea00', label: 'CAUTION ZONE' },
    DANGER:  { max: 200, color: '#ff1744', label: 'DANGER ZONE'  },
  },

  // WebSocket reconnect backoff (ms)
  WS_RECONNECT_INITIAL: 1000,
  WS_RECONNECT_MAX:     16000,
};

export default config;
