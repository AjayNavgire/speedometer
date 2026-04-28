

import React from 'react';
import { useSpeed } from '../../context/SpeedContext';

export default function ConnectionBadge() {
  const { connected } = useSpeed();

  const color = connected ? '#00e676' : '#ff1744';

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      background: '#060f18',
      border: `1px solid ${connected ? '#00e67640' : '#ff174440'}`,
      borderRadius: 20, padding: '6px 16px',
    }}>
      <div style={{
        width: 8, height: 8, borderRadius: '50%',
        background: color,
        boxShadow: `0 0 8px ${color}`,
        animation: connected ? 'pulse 1.5s ease infinite' : 'none',
      }} />
      <span style={{
        fontSize: 11, letterSpacing: 2,
        color,
        fontFamily: "'Share Tech Mono', monospace",
      }}>
        {connected ? 'LIVE' : 'RECONNECTING'}
      </span>
    </div>
  );
}
