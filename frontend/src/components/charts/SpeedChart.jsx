
import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { formatTime } from '../../utils/speedUtils';
import config         from '../../constants/config';

// Custom tooltip card shown on hover
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#0a1a28', border: '1px solid #1a3a50',
      borderRadius: 8, padding: '8px 14px',
      fontFamily: "'Share Tech Mono', monospace",
    }}>
      <p style={{ color: '#4a8090', margin: '0 0 4px', fontSize: 11 }}>{label}</p>
      <p style={{ color: '#00e676', margin: 0, fontSize: 16, fontWeight: 700 }}>
        {parseFloat(payload[0].value).toFixed(1)} km/h
      </p>
    </div>
  );
}

export default function SpeedChart({ readings }) {
  // Transform readings into Recharts-compatible data array
  const data = readings.map(r => ({
    time:  formatTime(r.recorded_at),
    speed: parseFloat(r.speed_kmh),
  }));

  return (
    <div style={{ width: '100%', height: 180 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#ff1744" stopOpacity={0.5} />
              <stop offset="50%"  stopColor="#ffea00" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#00e676" stopOpacity={0.1} />
            </linearGradient>
          </defs>

          <CartesianGrid stroke="#0d2030" strokeDasharray="3 3" vertical={false} />

          <XAxis dataKey="time"
            tick={{ fill: '#3a6070', fontSize: 10, fontFamily: "'Share Tech Mono', monospace" }}
            tickLine={false} axisLine={{ stroke: '#0d2030' }}
            interval="preserveStartEnd" />

          <YAxis domain={[0, config.SPEED_MAX]}
            tick={{ fill: '#3a6070', fontSize: 10, fontFamily: "'Share Tech Mono', monospace" }}
            tickLine={false} axisLine={false} />

          <Tooltip content={<CustomTooltip />} />

          {/* Zone threshold reference lines */}
          <ReferenceLine y={80}  stroke="#ffea00" strokeDasharray="4 4" strokeOpacity={0.4} />
          <ReferenceLine y={130} stroke="#ff1744" strokeDasharray="4 4" strokeOpacity={0.4} />

          <Area type="monotone" dataKey="speed"
            stroke="#00e676" strokeWidth={2}
            fill="url(#speedGradient)"
            dot={false} activeDot={{ r: 4, fill: '#00e676' }}
            isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
