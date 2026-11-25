import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useIsFocused } from 'expo-router';
import { TRIP_START_WINDOW_MS } from '@/lib/trip-start-window';

export function useStartTripStatus({
  tripId,
  status,
  departureTime,
  onRefresh,
}: {
  tripId: string;
  status: string;
  departureTime: string;
  onRefresh?: () => Promise<unknown>;
}) {
  const focused = useIsFocused();
  const [active, setActive] = useState(
    AppState.currentState == null || AppState.currentState === 'active',
  );
  const [now, setNow] = useState(Date.now);
  const [syncing, setSyncing] = useState(false);
  const [syncMeta, setSyncMeta] = useState({ attempts: 0, last: -Infinity });
  const mounted = useRef(true);
  const sync = useRef({ key: '', last: -Infinity, attempts: 0, inFlight: false });
  const refresh = useCallback(
    async (manual = false) => {
      if (!__DEV__ || !focused || !active || status !== 'PUBLISHED' || !onRefresh) return;
      const key = `${tripId}:${departureTime}`;
      if (sync.current.key !== key)
        sync.current = { key, last: -Infinity, attempts: 0, inFlight: false };
      const request = sync.current;
      const time = Date.now();
      if (request.inFlight || time - request.last < 30_000 || (!manual && request.attempts >= 4))
        return;
      request.last = time;
      if (time >= Date.parse(departureTime) + TRIP_START_WINDOW_MS) request.attempts++;
      request.inFlight = true;
      setSyncMeta({ attempts: request.attempts, last: time });
      setNow(time);
      setSyncing(true);
      try {
        await onRefresh();
      } catch {
        /* Apollo retains the query error; never invent a terminal trip state locally. */
      } finally {
        request.inFlight = false;
        if (mounted.current && sync.current === request) setSyncing(false);
      }
    },
    [tripId, status, departureTime, onRefresh, focused, active],
  );
  useEffect(() => {
    mounted.current = true;
    const sub = AppState.addEventListener('change', (state) => {
      setActive(state === 'active');
      if (state === 'active') setNow(Date.now());
    });
    return () => {
      mounted.current = false;
      sub.remove();
    };
  }, []);
  useEffect(() => {
    if (!__DEV__ || !focused || !active || status !== 'PUBLISHED') return;
    const timer = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, [focused, active, status, tripId, departureTime]);
  const visible = focused && active;
  const wasVisible = useRef(visible);
  useEffect(() => {
    if (visible && !wasVisible.current) void refresh(true);
    wasVisible.current = visible;
  }, [visible, refresh]);
  useEffect(() => {
    if (now >= Date.parse(departureTime) + TRIP_START_WINDOW_MS) void refresh();
  }, [now, status, departureTime, tripId, visible, refresh]);
  return {
    now,
    refresh,
    syncing,
    exhausted: syncMeta.attempts >= 4,
    canRetry: !syncing && now - syncMeta.last >= 30_000,
  };
}
