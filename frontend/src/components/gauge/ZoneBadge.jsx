
import React from 'react';
import { useSpeedZone } from '../../hooks/useSpeedZone';

export default function ZoneBadge() {
  const zone = useSpeedZone();

  return (
    <div style={{
      textAlign: 'center',
      fontFamily: "'Orbitron', monospace",
      fontSize: 13,
      letterSpacing: 3,
      color: zone.color,
      textShadow: `0 0 10px ${zone.color}80`,
      padding: '8px 0',
      transition: 'all 0.4s ease',
    }}>
      ● {zone.label}
    </div>
  );
}
