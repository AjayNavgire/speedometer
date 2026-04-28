
import config from '../constants/config';

export default class WebSocketService {
  constructor(url = config.WS_URL) {
    this.url           = url;
    this.ws            = null;
    this.retryDelay    = config.WS_RECONNECT_INITIAL;
    this.retryTimer    = null;
    this._destroyed    = false;   // prevents reconnect after explicit disconnect()

    // Callbacks — set these from outside (e.g. in a hook or component)
    this.onSpeedUpdate  = null;   // (data: object) => void
    this.onStatusChange = null;   // (connected: boolean) => void
    this.onError        = null;   // (message: string) => void
  }

  connect() {
    if (this._destroyed) return;
    if (this.ws?.readyState === WebSocket.OPEN) return;

    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      this.retryDelay = config.WS_RECONNECT_INITIAL; // reset backoff
      this._emit('status', true);
      this._emit('error', null);
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'speed_update' && msg.data) {
          this._emit('speed', msg.data);
        }
      } catch {
        /* ignore malformed messages */
      }
    };

    this.ws.onerror = () => {
      this._emit('error', 'WebSocket error — reconnecting…');
    };

    this.ws.onclose = () => {
      this._emit('status', false);
      if (!this._destroyed) this._scheduleReconnect();
    };
  }

  disconnect() {
    this._destroyed = true;
    clearTimeout(this.retryTimer);
    if (this.ws) {
      this.ws.onclose = null; // prevent reconnect loop
      this.ws.close();
      this.ws = null;
    }
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  _emit(type, payload) {
    if (type === 'speed'  && this.onSpeedUpdate)  this.onSpeedUpdate(payload);
    if (type === 'status' && this.onStatusChange) this.onStatusChange(payload);
    if (type === 'error'  && this.onError)        this.onError(payload);
  }

  _scheduleReconnect() {
    this.retryTimer = setTimeout(() => {
      this.retryDelay = Math.min(this.retryDelay * 2, config.WS_RECONNECT_MAX);
      this.connect();
    }, this.retryDelay);
  }
}
