
import { useMemo } from 'react';
import { useSpeed } from '../context/SpeedContext';
import { computeStats } from '../utils/speedUtils';

export function useSpeedStats() {
  const { readings } = useSpeed();

  const stats = useMemo(() => computeStats(readings), [readings]);

  return stats;
}
