import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

const CHECK_COOLDOWN_MS = 30000;

export function usePublishEligibility(
  refetch: () => Promise<unknown>,
  suspendedUntil?: string | null,
) {
  const latestRefetch = useRef(refetch);
  const deadline = suspendedUntil ? Date.parse(suspendedUntil) : NaN;
  const latestDeadline = useRef(deadline);
  useEffect(() => {
    latestRefetch.current = refetch;
    latestDeadline.current = deadline;
  }, [refetch, deadline]);
  const focused = useRef(false);
  const foreground = useRef(
    AppState.currentState !== 'background' && AppState.currentState !== 'inactive',
  );
  const mounted = useRef(true);
  const inFlight = useRef<Promise<void> | null>(null);
  const lastAttempt = useRef(-Infinity);
  const lastExpiryCheck = useRef<number | null>(null);
  const [{ status, checkedAt }, setCheck] = useState<{
    status: 'checking' | 'ready' | 'error';
    checkedAt: number;
  }>({ status: 'checking', checkedAt: 0 });
  const [retrySeconds, setRetrySeconds] = useState(0);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const check = useCallback((force: boolean): Promise<void> => {
    if (!focused.current || !foreground.current) return Promise.resolve();
    if (inFlight.current) return inFlight.current;
    if (!force && Date.now() - lastAttempt.current < CHECK_COOLDOWN_MS) return Promise.resolve();
    lastAttempt.current = Date.now();
    setRetrySeconds(30);
    setCheck((previous) => ({ ...previous, status: 'checking' }));
    const request = Promise.resolve()
      .then(() => latestRefetch.current())
      .then(() => {
        if (mounted.current) setCheck({ status: 'ready', checkedAt: Date.now() });
      })
      .catch(() => {
        if (mounted.current) {
          setRetrySeconds(
            Math.max(0, Math.ceil((lastAttempt.current + CHECK_COOLDOWN_MS - Date.now()) / 1000)),
          );
          setCheck((previous) => ({ ...previous, status: 'error' }));
        }
      })
      .finally(() => {
        inFlight.current = null;
      });
    inFlight.current = request;
    return request;
  }, []);

  const refresh = useCallback(() => {
    const expiry = latestDeadline.current;
    const due =
      Number.isFinite(expiry) && expiry <= Date.now() && lastExpiryCheck.current !== expiry;
    if (due && focused.current && foreground.current && !inFlight.current)
      lastExpiryCheck.current = expiry;
    return check(due);
  }, [check]);
  // A server rejection is new evidence; revalidate even inside the ordinary cooldown.
  const revalidate = useCallback(() => check(true), [check]);

  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      foreground.current =
        AppState.currentState !== 'background' && AppState.currentState !== 'inactive';
      void refresh();
      const listener = AppState.addEventListener('change', (state) => {
        foreground.current = state === 'active';
        if (state === 'active') void refresh();
      });
      return () => {
        focused.current = false;
        listener.remove();
      };
    }, [refresh]),
  );

  useEffect(() => {
    const remaining = deadline - Date.now();
    if (!Number.isFinite(remaining) || remaining <= 0 || status !== 'ready') return;
    const timer = setTimeout(() => void refresh(), Math.min(remaining + 50, 2147483647));
    return () => clearTimeout(timer);
  }, [deadline, refresh, status, checkedAt]);

  useEffect(() => {
    if (status !== 'error') return;
    const timer = setInterval(() => {
      setRetrySeconds(
        Math.max(0, Math.ceil((lastAttempt.current + CHECK_COOLDOWN_MS - Date.now()) / 1000)),
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  return {
    status,
    hasChecked: checkedAt > 0,
    refresh,
    revalidate,
    retrySeconds,
    suspended: Number.isFinite(deadline) && deadline > checkedAt,
  };
}
