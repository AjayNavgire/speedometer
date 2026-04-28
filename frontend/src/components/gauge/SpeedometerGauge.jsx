
import React, { useMemo } from 'react';
import { speedToAngle }   from '../../utils/speedUtils';
import config             from '../../constants/config';

// ── Gauge geometry constants ──────────────────────────────────────────────────
const CX = 200, CY = 200, R = 160;
const START_ANGLE = -220;
const END_ANGLE   =  40;
const SWEEP       = END_ANGLE - START_ANGLE;

/** Convert polar angle (degrees) → SVG cartesian coordinates */
function polar(cx, cy, r, angleDeg) {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/** SVG arc path string */
function arcPath(cx, cy, r, startDeg, endDeg) {
  const s  = polar(cx, cy, r, startDeg);
  const e  = polar(cx, cy, r, endDeg);
  const lg = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${lg} 1 ${e.x} ${e.y}`;
}

/** Map speed (0–MAX) to arc degree */
function speedToDeg(speed) {
  const clamped = Math.max(0, Math.min(speed, config.SPEED_MAX));
  return START_ANGLE + (clamped / config.SPEED_MAX) * SWEEP;
}

// Colour bands that overlay the arc
const BANDS = [
  { from:   0, to:  80, color: '#00e676' },
  { from:  80, to: 130, color: '#ffea00' },
  { from: 130, to: 200, color: '#ff1744' },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function SpeedometerGauge({ speed = 0 }) {
  const needleAngle = speedToAngle(speed);

  // Pre-build tick marks (only recalculates if SPEED_MAX changes — effectively once)
  const ticks = useMemo(() => {
    const result = [];
    for (let s = 0; s <= config.SPEED_MAX; s += 10) {
      const deg    = speedToDeg(s);
      const inner  = polar(CX, CY, R - (s % 20 === 0 ? 22 : 14), deg);
      const outer  = polar(CX, CY, R, deg);
      const label  = s % 20 === 0 ? s : null;
      const lPos   = polar(CX, CY, R - 36, deg);
      result.push({ deg, inner, outer, label, lPos });
    }
    return result;
  }, []);

  // Needle geometry
  const tip = polar(CX, CY, R - 25, needleAngle);
  const bl  = polar(CX, CY, 18,     needleAngle - 90);
  const br  = polar(CX, CY, 18,     needleAngle + 90);

  return (
    <svg
      viewBox="0 0 400 350"
      style={{ width: '100%', maxWidth: 480, filter: 'drop-shadow(0 0 32px rgba(0,230,118,0.15))' }}
      aria-label={`Speedometer showing ${speed.toFixed(1)} km/h`}
    >
      {/* ── Bezel ── */}
      <circle cx={CX} cy={CY} r={R + 14} fill="url(#bezel)" stroke="#1a2a3a" strokeWidth="2" />
      <circle cx={CX} cy={CY} r={R + 8}  fill="none" stroke="#0d1f2d" strokeWidth="4" />

      {/* ── Background track ── */}
      <path d={arcPath(CX, CY, R, START_ANGLE, END_ANGLE)}
        fill="none" stroke="#0d2030" strokeWidth="24" strokeLinecap="round" />

      {/* ── Speed zone colour bands ── */}
      {BANDS.map(band => {
        const bStart = START_ANGLE + (band.from / config.SPEED_MAX) * SWEEP;
        const bEnd   = START_ANGLE + (band.to   / config.SPEED_MAX) * SWEEP;
        return (
          <path key={band.from}
            d={arcPath(CX, CY, R, bStart, bEnd)}
            fill="none" stroke={band.color}
            strokeWidth="14" strokeLinecap="round" opacity="0.85" />
        );
      })}

      {/* ── Tick marks & labels ── */}
      {ticks.map(({ deg, inner, outer, label, lPos }) => (
        <g key={deg}>
          <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y}
            stroke={label != null ? '#b0c8d8' : '#4a6070'}
            strokeWidth={label != null ? 2.5 : 1.5} strokeLinecap="round" />
          {label != null && (
            <text x={lPos.x} y={lPos.y}
              textAnchor="middle" dominantBaseline="middle"
              fill="#7a9ab0" fontSize="13"
              fontFamily="'Share Tech Mono', monospace"
              style={{ userSelect: 'none' }}>
              {label}
            </text>
          )}
        </g>
      ))}

      {/* ── Animated needle (CSS transition for GPU compositing) ── */}
      <polygon
        points={`${tip.x},${tip.y} ${bl.x},${bl.y} ${br.x},${br.y}`}
        fill="url(#needle)"
        style={{ transition: 'all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94)' }} />

      {/* Pivot cap */}
      <circle cx={CX} cy={CY} r={18} fill="url(#pivot)" />
      <circle cx={CX} cy={CY} r={6}  fill="#00e676" />

      {/* ── Digital display ── */}
      <rect x={134} y={252} width={132} height={46} rx="8"
        fill="#020d14" stroke="#0a3040" strokeWidth="1.5" />
      <text x={200} y={268} textAnchor="middle" dominantBaseline="middle"
        fill="#00e676" fontSize="30"
        fontFamily="'Orbitron', monospace" fontWeight="700"
        style={{ transition: 'all 0.3s ease' }}>
        {speed.toFixed(1)}
      </text>
      <text x={200} y={290} textAnchor="middle"
        fill="#3a6070" fontSize="11" fontFamily="'Share Tech Mono', monospace">
        km/h
      </text>

      {/* ── Gradient defs ── */}
      <defs>
        <radialGradient id="bezel" cx="40%" cy="35%">
          <stop offset="0%"   stopColor="#1e3448" />
          <stop offset="100%" stopColor="#0a1822" />
        </radialGradient>
        <linearGradient id="needle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor="#ff4444" />
          <stop offset="100%" stopColor="#ff8888" />
        </linearGradient>
        <radialGradient id="pivot" cx="40%" cy="35%">
          <stop offset="0%"   stopColor="#304050" />
          <stop offset="100%" stopColor="#0a1520" />
        </radialGradient>
      </defs>
    </svg>
  );
}
