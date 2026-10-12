import { useCallback, useEffect, useRef, useState } from 'react';
import { useApolloClient } from '@apollo/client/react';
import {
  PREPARE_TRIP_BASELINE_QUERY,
  TRIP_BASELINE_QUERY,
} from '@/graphql/queries/routing.queries';
import type { PublishBaseline } from '@/types/publish-trip';
import type { GoongCoordinate } from '@/components/map/goong-map.types';
export function usePublishBaseline() {
  const client = useApolloClient(),
    version = useRef(0),
    current = useRef<PublishBaseline | null>(null);
  const [baseline, setBaseline] = useState<PublishBaseline | null>(null),
    [isConfirmed, setConfirmed] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
  const invalidate = useCallback(() => {
    version.current++;
    current.current = null;
    setBaseline(null);
    setConfirmed(false);
    setBusy(false);
    setError(null);
  }, []);
  useEffect(
    () => () => {
      version.current++;
    },
    [],
  );
  useEffect(() => {
    if (!baseline) return;
    const timer = setTimeout(
      () => {
        setConfirmed(false);
        setError('Tuyến đã hết hiệu lực. Vui lòng xác nhận lại.');
      },
      Math.max(0, Date.parse(baseline.expiresAt) - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [baseline]);
  const prepare = useCallback(
    async (origin: GoongCoordinate, destination: GoongCoordinate) => {
      const request = ++version.current;
      setBusy(true);
      setConfirmed(false);
      setError(null);
      try {
        const response = await client.query<{ prepareTripBaseline: PublishBaseline }>({
          query: PREPARE_TRIP_BASELINE_QUERY,
          variables: { input: { origin, destination } },
          fetchPolicy: 'network-only',
        });
        if (request !== version.current) return null;
        const value = response.data?.prepareTripBaseline;
        if (
          !value?.baselineRouteId ||
          (value.route.points?.length ?? 0) < 2 ||
          !Number.isFinite(Date.parse(value.expiresAt)) ||
          Date.parse(value.expiresAt) <= Date.now()
        )
          throw new Error();
        current.current = value;
        setBaseline(value);
        return value;
      } catch {
        if (request === version.current) {
          setError('Không thể chuẩn bị tuyến. Vui lòng thử lại.');
          current.current = null;
          setBaseline(null);
        }
        return null;
      } finally {
        if (request === version.current) setBusy(false);
      }
    },
    [client],
  );
  const refresh = useCallback(
    async (confirm: boolean) => {
      const previous = current.current;
      if (!previous) return null;
      const request = ++version.current;
      setBusy(true);
      setError(null);
      try {
        const response = await client.query<{ tripBaseline: PublishBaseline }>({
          query: TRIP_BASELINE_QUERY,
          variables: { baselineRouteId: previous.baselineRouteId },
          fetchPolicy: 'network-only',
        });
        if (request !== version.current) return null;
        const value = response.data?.tripBaseline;
        if (
          value?.baselineRouteId !== previous.baselineRouteId ||
          !Number.isFinite(Date.parse(value.expiresAt)) ||
          Date.parse(value.expiresAt) <= Date.now()
        )
          throw new Error();
        current.current = value;
        setBaseline(value);
        if (confirm) setConfirmed(true);
        return value;
      } catch {
        if (request === version.current) {
          setConfirmed(false);
          setError('Không thể xác minh tuyến đã chọn. Vui lòng xác nhận lại tuyến.');
        }
        return null;
      } finally {
        if (request === version.current) setBusy(false);
      }
    },
    [client],
  );
  const confirm = useCallback(() => refresh(true), [refresh]),
    refreshPolicy = useCallback(() => refresh(false), [refresh]);
  return {
    baseline,
    isConfirmed,
    busy,
    error,
    prepare,
    confirm,
    refreshPolicy,
    invalidate,
    status: busy ? 'loading' : error ? 'error' : baseline ? 'ready' : 'idle',
  };
}
