import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export function usePickupClock() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const refresh = () => setNow(Date.now());
    const sync = (state: string) => {
      clearInterval(timer);
      if (state === 'active') {
        refresh();
        timer = setInterval(refresh, 15000);
      }
    };
    sync(AppState.currentState ?? 'active');
    const listener = AppState.addEventListener('change', sync);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  return now;
}
