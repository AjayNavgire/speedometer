# Speedometer — Real-Time Telemetry App

Real-time speedometer built with **Node.js**, **PostgreSQL**, **React**, and **Docker**.

## Quick Start

```bash
docker compose up --build
# Open http://localhost:3000
```

## Architecture

```
Sensor Simulator (1 s)
        │  INSERT INTO speed_readings
        ▼
  PostgreSQL 16
        │  trg_speed_insert → pg_notify('speed_update', payload)
        ▼
  Node.js Backend
        │  LISTEN client receives notification
        │  WebSocket server broadcasts to all clients
        ▼
    Nginx Proxy
        │  /api/*  → backend REST
        │  /ws     → backend WebSocket (Upgrade header)
        ▼
  React Frontend
        │  SpeedContext (WebSocketService + fetchReadings)
        │  SpeedometerGauge (SVG, CSS needle transition)
        └  SpeedChart (Recharts AreaChart)
```

## Folder Structure

```
speedometer/
├── backend/
│   ├── src/
│   │   ├── server.js           # HTTP server boot (entry point)
│   │   ├── app.js              # Express app factory + middleware
│   │   ├── config/
│   │   │   ├── env.js          # Validated environment config
│   │   │   └── db.js           # pg.Pool + pg.Client + waitUntilReady
│   │   ├── routes/
│   │   │   ├── reading.routes.js
│   │   │   └── health.routes.js
│   │   ├── controllers/
│   │   │   ├── readingController.js
│   │   │   └── healthController.js
│   │   ├── services/
│   │   │   ├── readingService.js   # Business logic
│   │   │   └── sensorService.js    # Simulator singleton
│   │   ├── models/
│   │   │   └── Reading.js          # SQL queries only
│   │   ├── middleware/
│   │   │   ├── validate.js
│   │   │   ├── schemas.js
│   │   │   ├── errorHandler.js
│   │   │   ├── notFound.js
│   │   │   └── requestLogger.js
│   │   ├── websocket/
│   │   │   ├── wsServer.js         # WS init + broadcast()
│   │   │   └── dbListener.js       # LISTEN → broadcast bridge
│   │   └── utils/
│   │       ├── logger.js           # Structured JSON logger
│   │       └── AppError.js         # Operational error class
│   ├── package.json
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── index.js            # ReactDOM.createRoot (entry point)
│   │   ├── App.jsx             # Root: wraps tree in SpeedProvider
│   │   ├── constants/
│   │   │   └── config.js       # All REACT_APP_ env vars + constants
│   │   ├── context/
│   │   │   └── SpeedContext.js # Provider + useSpeed() hook
│   │   ├── hooks/
│   │   │   ├── useSpeedStats.js
│   │   │   └── useSpeedZone.js
│   │   ├── services/
│   │   │   ├── api.js          # All fetch() calls (REST client)
│   │   │   └── websocket.js    # WebSocketService class
│   │   ├── utils/
│   │   │   └── speedUtils.js   # Pure helper functions
│   │   ├── pages/
│   │   │   └── DashboardPage.jsx
│   │   └── components/
│   │       ├── gauge/
│   │       │   ├── SpeedometerGauge.jsx  # SVG analog gauge
│   │       │   └── ZoneBadge.jsx
│   │       ├── charts/
│   │       │   ├── SpeedChart.jsx        # Recharts AreaChart
│   │       │   └── ChartLegend.jsx
│   │       └── ui/
│   │           ├── StatsBar.jsx
│   │           ├── ConnectionBadge.jsx
│   │           └── ErrorToast.jsx
│   ├── public/index.html
│   ├── package.json
│   └── Dockerfile
│
├── db/
│   └── init.sql        # Schema + trigger + seed data
├── nginx/
│   └── default.conf    # SPA serving + API/WS proxy
└── docker-compose.yml
```

## API Reference

| Method | Path                      | Description                     |
|--------|---------------------------|---------------------------------|
| GET    | /health                   | Liveness probe                  |
| GET    | /api/readings?limit=60    | Last N readings (oldest→newest) |
| GET    | /api/readings/stats?seconds=60 | Min/Max/Avg aggregate      |
| POST   | /api/readings             | Insert a reading manually       |

WebSocket: `ws://localhost:4000` — receives `{ type: "speed_update", data: { ... } }` on every DB insert.

## Services

| Service  | URL                    |
|----------|------------------------|
| UI       | http://localhost:3000  |
| API      | http://localhost:4000  |
| Database | localhost:5432         |
