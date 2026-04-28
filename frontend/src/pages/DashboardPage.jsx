
import React from 'react';
import { useSpeed }        from '../context/SpeedContext';
import SpeedometerGauge    from '../components/gauge/SpeedometerGauge';
import ZoneBadge           from '../components/gauge/ZoneBadge';
import SpeedChart          from '../components/charts/SpeedChart';
import ChartLegend         from '../components/charts/ChartLegend';
import StatsBar            from '../components/ui/StatsBar';
import ConnectionBadge     from '../components/ui/ConnectionBadge';
import ErrorToast          from '../components/ui/ErrorToast';

export default function DashboardPage() {
  const { current, readings } = useSpeed();

  const speed  = current ?? 0;
  const lastTs = readings.length > 0
    ? new Date(readings[readings.length - 1].recorded_at).toLocaleTimeString()
    : '—';

  return (
    <div style={{
      minHeight: '100vh',
      background: '#050a0f',
      color: '#c8dce8',
      fontFamily: "'Share Tech Mono', monospace",
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* ── Header ── */}
      <header style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        padding: '18px 32px',
        borderBottom: '1px solid #0a2030',
        background: 'linear-gradient(180deg, #060f18 0%, #050a0f 100%)',
      }}>
        <div>
          <h1 style={{
            margin: 0, fontSize: 22, letterSpacing: 4,
            fontFamily: "'Orbitron', monospace", fontWeight: 900,
            color: '#00e676', textShadow: '0 0 20px rgba(0,230,118,0.4)',
          }}>
            SPEEDOMETER
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 11, color: '#3a5060', letterSpacing: 2 }}>
            REAL-TIME TELEMETRY — SENSOR-01
          </p>
        </div>
        <ConnectionBadge />
      </header>

      {/* ── Main content ── */}
      <main style={{
        flex: 1, display: 'flex', flexWrap: 'wrap',
        gap: 24, padding: '28px 32px', alignItems: 'flex-start',
      }}>

        {/* Left column: gauge + zone badge */}
        <div style={{
          flex: '0 0 auto', width: 340,
          display: 'flex', flexDirection: 'column', gap: 16,
        }}>
          <SpeedometerGauge speed={speed} />
          <ZoneBadge />
        </div>

        {/* Right column: stats + chart */}
        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 20 }}>

          <StatsBar />

          {/* Chart panel */}
          <div style={{
            background: '#060f18',
            border: '1px solid #0a2030',
            borderRadius: 12, padding: '20px 16px 12px',
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'baseline', marginBottom: 14,
            }}>
              <span style={{ fontSize: 11, letterSpacing: 2, color: '#3a6070' }}>
                SPEED HISTORY ({readings.length}s)
              </span>
              <span style={{ fontSize: 10, color: '#2a4050' }}>
                LAST UPDATE: {lastTs}
              </span>
            </div>

            <SpeedChart readings={readings} />
            <ChartLegend />
          </div>

          {/* Footer metadata */}
          <div style={{
            fontSize: 10, color: '#1a3040', letterSpacing: 1,
            display: 'flex', justifyContent: 'space-between',
          }}>
            <span>DB → NOTIFY → WebSocket → React  |  1 s interval</span>
            <span>{readings.length} readings in memory</span>
          </div>
        </div>
      </main>

      {/* Global error notification */}
      <ErrorToast />

      {/* Global keyframe animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
