
import { useMemo } from 'react';
import { useSpeed } from '../context/SpeedContext';
import { getSpeedZone } from '../utils/speedUtils';

export function useSpeedZone() {
  const { current } = useSpeed();
  return useMemo(() => getSpeedZone(current), [current]);
}
