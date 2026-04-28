

import React from 'react';
import { useSpeed } from '../../context/SpeedContext';

export default function ErrorToast() {
  const { error } = useSpeed();

  if (!error) return null;

  return (
    <div style={{
      position: 'fixed', bottom: 20, left: '50%',
      transform: 'translateX(-50%)',
      background: '#1a0010',
      border: '1px solid #ff174460',
      borderRadius: 8, padding: '10px 20px',
      fontSize: 12, color: '#ff6060',
      fontFamily: "'Share Tech Mono', monospace",
      zIndex: 100,
    }}>
      ⚠ {error}
    </div>
  );
}
