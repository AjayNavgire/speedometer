
import React from 'react';
import { useSpeedStats } from '../../hooks/useSpeedStats';

function StatCard({ label, value, color }) {
  return (
    <div style={{ textAlign: 'center', flex: 1 }}>
      <div style={{
        fontFamily: "'Orbitron', monospace",
        fontSize: 22, fontWeight: 700,
        color,
        textShadow: `0 0 12px ${color}60`,
        transition: 'all 0.3s ease',
      }}>
        {value}
      </div>
      <div style={{
        fontFamily: "'Share Tech Mono', monospace",
        fontSize: 11, color: '#3a6070',
        marginTop: 4, letterSpacing: 2,
        textTransform: 'uppercase',
      }}>
        {label}
      </div>
    </div>
  );
}

function Divider() {
  return <div style={{ width: 1, background: '#0a2030' }} />;
}

export default function StatsBar() {
  const { min, max, avg } = useSpeedStats();

  return (
    <div style={{
      display: 'flex', gap: 8,
      background: '#060f18',
      border: '1px solid #0a2030',
      borderRadius: 12, padding: '16px 24px',
    }}>
      <StatCard label="Min" value={min} color="#00b0ff" />
      <Divider />
      <StatCard label="Avg" value={avg} color="#ffea00" />
      <Divider />
      <StatCard label="Max" value={max} color="#ff4444" />
    </div>
  );
}
