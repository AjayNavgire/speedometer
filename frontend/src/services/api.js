
import config from '../constants/config';

const BASE = config.API_BASE_URL;

/** Shared fetch wrapper — throws on non-2xx responses */
async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const body = await res.json();

  if (!res.ok) {
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }

  return body;
}

/**
 * Fetch the most recent N speed readings (oldest → newest).
 * @param {number} [limit=60]
 * @returns {Promise<Array>}
 */
export async function fetchReadings(limit = 60) {
  const { data } = await request(`/api/readings?limit=${limit}`);
  return data;
}

/**
 * Manually POST a speed reading (useful for testing).
 * @param {{ speed_kmh: number, sensor_id?: string }} payload
 * @returns {Promise<object>} The created reading
 */
export async function postReading(payload) {
  const { data } = await request('/api/readings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data;
}

/**
 * Fetch aggregate stats for the last N seconds.
 * @param {number} [seconds=60]
 * @returns {Promise<{ min: string, max: string, avg: string, count: number }>}
 */
export async function fetchStats(seconds = 60) {
  const { data } = await request(`/api/readings/stats?seconds=${seconds}`);
  return data;
}
