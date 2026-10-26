import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useIsFocused } from 'expo-router';
import * as Location from 'expo-location';
import { useMutation, useQuery } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { ACTIVE_TRIP_QUERY, UPDATE_TRIP_POSITION } from '@/graphql/queries/active-trip.queries';
import type { ActivePosition, ActiveTripView } from '@/types/active-trip';
export function useActiveTrip(tripId: string, bookingId?: string) {
  const { user } = useAuth();
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [localPosition, setLocalPosition] = useState<ActivePosition | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const query = useQuery<{ activeTrip: ActiveTripView }>(ACTIVE_TRIP_QUERY, {
    variables: { tripId, bookingId },
    skip: !tripId || !user || !focused || !foreground,
    fetchPolicy: 'no-cache',
  });
  const [publish] = useMutation(UPDATE_TRIP_POSITION);
  const refetch = query.refetch;
  const view =
    !query.error && query.data?.activeTrip.viewerId === user?.id
      ? query.data?.activeTrip
      : undefined;
  const enabled = focused && foreground && !!user;
  const [now, setNow] = useState(Date.now);
  const inFlight = useRef(false);
  const role = view?.role;
  const uploadSeconds = view?.uploadSeconds ?? 5;
  const stationarySeconds = view?.stationarySeconds ?? 15;
  const hasView = !!view;
  const boarded = !!view?.boardedAt;
  useEffect(() => {
    const listener = AppState.addEventListener('change', (s) => {
      setForeground(s === 'active');
      if (s === 'active') setNow(Date.now());
    });
    return () => listener.remove();
  }, []);
  useEffect(() => {
    if (!enabled || !hasView || query.loading) return;
    const timer = setInterval(
      () => {
        setNow(Date.now());
        void refetch().catch(() => {});
      },
      (view?.viewerPollSeconds ?? 5) * 1000,
    );
    return () => clearInterval(timer);
  }, [enabled, hasView, query.loading, refetch, view?.viewerPollSeconds]);
  useEffect(() => {
    if (!enabled || !hasView || Platform.OS === 'web' || (role === 'PASSENGER' && boarded)) return;
    let stopped = false,
      watcher: Location.LocationSubscription | undefined,
      lastSent = 0;
    void (async () => {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (stopped) return;
      setLocationError(null);
      if (permission.status !== 'granted') {
        setLocationError(
          role === 'DRIVER'
            ? 'Cần cho phép vị trí để cập nhật xe và duyệt yêu cầu.'
            : 'Chưa bật vị trí của bạn. Bạn vẫn xem được vị trí xe.',
        );
        return;
      }
      watcher = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: uploadSeconds * 1000,
          distanceInterval: 0,
        },
        (location) => {
          if (stopped) return;
          const { coords, timestamp } = location;
          const sample = {
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracyMeters: coords.accuracy ?? 10000,
            sampledAt: new Date(timestamp).toISOString(),
            ...(coords.heading != null && coords.heading >= 0 ? { bearing: coords.heading } : {}),
          };
          setLocalPosition(sample);
          if (role !== 'DRIVER' || inFlight.current) return;
          const interval =
            (coords.speed != null && coords.speed < 0.5 ? stationarySeconds : uploadSeconds) * 1000;
          if (Date.now() - lastSent < interval) return;
          lastSent = Date.now();
          inFlight.current = true;
          void publish({ variables: { tripId, input: { ...sample, sampleSequence: timestamp } } })
            .then(() => {
              if (!stopped) setLocationError(null);
            })
            .catch(() => {
              if (!stopped) setLocationError('Chưa gửi được vị trí xe. Kiểm tra kết nối.');
            })
            .finally(() => {
              inFlight.current = false;
            });
        },
      );
      if (stopped) watcher.remove();
    })().catch(() => {
      if (!stopped) setLocationError('Không lấy được vị trí. Kiểm tra GPS và quyền truy cập.');
    });
    return () => {
      stopped = true;
      watcher?.remove();
    };
  }, [
    enabled,
    user?.id,
    role,
    uploadSeconds,
    stationarySeconds,
    publish,
    tripId,
    hasView,
    boarded,
  ]);
  const refresh = useCallback(() => refetch(), [refetch]);
  return {
    view,
    loading: query.loading,
    error: query.error,
    refresh,
    localPosition: enabled && hasView && !(role === 'PASSENGER' && boarded) ? localPosition : null,
    locationError: role === 'PASSENGER' && boarded ? null : locationError,
    now,
  };
}
