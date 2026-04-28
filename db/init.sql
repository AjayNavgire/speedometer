-- ============================================================
-- db/init.sql
-- Auto-executed by the postgres Docker image on first boot.
--
-- Creates:
--   1. speed_readings table  — time-series sensor data
--   2. Descending index      — fast "latest N rows" queries
--   3. notify_speed_insert() — trigger function using pg_notify
--   4. trg_speed_insert      — fires the function on every INSERT
--   5. Seed rows             — initial data so the UI isn't empty
-- ============================================================

-- ── Table ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS speed_readings (
    id          SERIAL PRIMARY KEY,
    speed_kmh   NUMERIC(6, 2)  NOT NULL CHECK (speed_kmh >= 0),
    recorded_at TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    sensor_id   VARCHAR(64)    NOT NULL DEFAULT 'sensor-01',
    unit        VARCHAR(10)    NOT NULL DEFAULT 'km/h'
);

-- ── Index ─────────────────────────────────────────────────────────────────────
-- Optimises ORDER BY recorded_at DESC LIMIT N (the most common query pattern)
CREATE INDEX IF NOT EXISTS idx_speed_readings_recorded_at
    ON speed_readings (recorded_at DESC);

-- ── Trigger function ──────────────────────────────────────────────────────────
-- pg_notify sends a JSON payload on the 'speed_update' channel.
-- The Node.js LISTEN client receives this and broadcasts via WebSocket.
-- This is the core of the zero-polling real-time architecture.
CREATE OR REPLACE FUNCTION notify_speed_insert()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM pg_notify(
        'speed_update',
        json_build_object(
            'id',          NEW.id,
            'speed_kmh',   NEW.speed_kmh,
            'recorded_at', NEW.recorded_at,
            'sensor_id',   NEW.sensor_id,
            'unit',        NEW.unit
        )::text
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ── Trigger ───────────────────────────────────────────────────────────────────
CREATE OR REPLACE TRIGGER trg_speed_insert
    AFTER INSERT ON speed_readings
    FOR EACH ROW EXECUTE FUNCTION notify_speed_insert();

-- ── Seed data ─────────────────────────────────────────────────────────────────
-- Provides initial history so the chart is populated on first load.
INSERT INTO speed_readings (speed_kmh, recorded_at, sensor_id) VALUES
    (0,    NOW() - INTERVAL '10 seconds', 'sensor-01'),
    (12,   NOW() - INTERVAL '9 seconds',  'sensor-01'),
    (28,   NOW() - INTERVAL '8 seconds',  'sensor-01'),
    (45,   NOW() - INTERVAL '7 seconds',  'sensor-01'),
    (63,   NOW() - INTERVAL '6 seconds',  'sensor-01'),
    (80,   NOW() - INTERVAL '5 seconds',  'sensor-01'),
    (95,   NOW() - INTERVAL '4 seconds',  'sensor-01'),
    (110,  NOW() - INTERVAL '3 seconds',  'sensor-01'),
    (98,   NOW() - INTERVAL '2 seconds',  'sensor-01'),
    (87,   NOW() - INTERVAL '1 second',   'sensor-01');
