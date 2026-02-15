import { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';

export function useSessionTimer(startedAt: number | null, active: boolean) {
  const [display, setDisplay] = useState('00:00');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(startedAt);
  const backgroundedAtRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (intervalRef.current != null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const computeElapsed = (): number => {
    const start = startTimeRef.current;
    if (start == null) return 0;
    return Math.floor((Date.now() - start) / 1000);
  };

  const formatMmSs = (totalSeconds: number): string => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const tick = () => {
    setDisplay(formatMmSs(computeElapsed()));
  };

  useEffect(() => {
    if (!active || startedAt == null) {
      clearTimer();
      setDisplay('00:00');
      return;
    }

    startTimeRef.current = startedAt;
    setDisplay(formatMmSs(computeElapsed()));

    intervalRef.current = setInterval(tick, 1000);

    const handleAppState = (next: AppStateStatus) => {
      if (next === 'background') {
        backgroundedAtRef.current = Date.now();
      } else if (next === 'active' && backgroundedAtRef.current != null) {
        backgroundedAtRef.current = null;
        tick();
      }
    };

    const sub = AppState.addEventListener('change', handleAppState);

    return () => {
      clearTimer();
      sub.remove();
    };
  }, [active, startedAt]);

  return display;
}
