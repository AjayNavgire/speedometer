

import React, {
  createContext, useContext, useEffect, useRef,
  useState, useCallback,
} from 'react';

import { fetchReadings }    from '../services/api';
import WebSocketService     from '../services/websocket';
import { appendReading }    from '../utils/speedUtils';
import config               from '../constants/config';

// ── Context definition ────────────────────────────────────────────────────────
const SpeedContext = createContext(null);

/**
 * Hook to consume speed context.
 * Throws if used outside <SpeedProvider>.
 */
export function useSpeed() {
  const ctx = useContext(SpeedContext);
  if (!ctx) throw new Error('useSpeed must be used within a SpeedProvider');
  return ctx;
}

// ── Provider ──────────────────────────────────────────────────────────────────
export function SpeedProvider({ children }) {
  const [readings,  setReadings]  = useState([]);      // time-series array
  const [current,   setCurrent]   = useState(null);    // latest speed value
  const [connected, setConnected] = useState(false);   // WS connection status
  const [error,     setError]     = useState(null);    // error message string

  const wsRef = useRef(null);

  // ── Initial history fetch ─────────────────────────────────────────────────
  const loadHistory = useCallback(async () => {
    try {
      const data = await fetchReadings(config.MAX_HISTORY);
      setReadings(data);
      if (data.length > 0) {
        setCurrent(parseFloat(data[data.length - 1].speed_kmh));
      }
    } catch (err) {
      setError('Failed to load history: ' + err.message);
    }
  }, []);

  // ── WebSocket setup ───────────────────────────────────────────────────────
  useEffect(() => {
    loadHistory();

    const ws = new WebSocketService();

    // Wire up callbacks
    ws.onSpeedUpdate = (data) => {
      const speed = parseFloat(data.speed_kmh);
      setCurrent(speed);
      setReadings(prev => appendReading(prev, data, config.MAX_HISTORY));
    };
    ws.onStatusChange = (isConnected) => {
      setConnected(isConnected);
      if (isConnected) setError(null);
    };
    ws.onError = (msg) => setError(msg);

    ws.connect();
    wsRef.current = ws;

    // Cleanup on unmount
    return () => ws.disconnect();
  }, [loadHistory]);

  const value = { readings, current, connected, error };

  return (
    <SpeedContext.Provider value={value}>
      {children}
    </SpeedContext.Provider>
  );
}
