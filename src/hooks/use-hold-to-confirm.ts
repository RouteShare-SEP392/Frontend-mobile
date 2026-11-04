import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';

export function useHoldToConfirm(durationMs: number, onConfirm: () => void) {
  const [progress] = useState(() => new Animated.Value(0));
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    progress.stopAnimation();
    progress.setValue(0);
    setHolding(false);
  }, [progress]);

  const start = useCallback(() => {
    setHolding(true);
    Animated.timing(progress, {
      toValue: 1,
      duration: durationMs,
      useNativeDriver: false,
    }).start();
    timer.current = setTimeout(() => {
      stop();
      onConfirm();
    }, durationMs);
  }, [durationMs, onConfirm, progress, stop]);

  /** Returns true when the hold ended before the duration, so nothing fired. */
  const release = useCallback(() => {
    const early = timer.current !== null;
    stop();
    return early;
  }, [stop]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return { progress, holding, start, release };
}
