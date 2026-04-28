
import React from 'react';

const ITEMS = [
  { color: '#00e676', label: 'SAFE < 80' },
  { color: '#ffea00', label: 'CAUTION 80–130' },
  { color: '#ff1744', label: 'DANGER > 130' },
];

export default function ChartLegend() {
  return (
    <div style={{ display: 'flex', gap: 16, marginTop: 10, justifyContent: 'flex-end' }}>
      {ITEMS.map(({ color, label }) => (
        <span key={label} style={{
          fontSize: 10, color: '#3a5060',
          display: 'flex', alignItems: 'center', gap: 5,
        }}>
          <span style={{
            display: 'inline-block', width: 24, height: 2,
            background: color, borderRadius: 2,
          }} />
          {label}
        </span>
      ))}
    </div>
  );
}
