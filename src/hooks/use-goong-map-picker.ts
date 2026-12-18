import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { useLazyQuery } from '@apollo/client/react';
import { REVERSE_GEOCODE } from '@/graphql/queries/geocoding.queries';
import type { MapLocation } from '@/constants/map-locations';
import { HCMC_REGION } from '@/constants/map-locations';
import type { GoongCameraRequest, GoongCameraState } from '@/components/map/goong-map.types';

export function useGoongMapPicker(initial?: MapLocation, initialPin?: MapLocation) {
  const [center] = useState(
    () => initial ?? { latitude: HCMC_REGION.latitude, longitude: HCMC_REGION.longitude },
  );
  const [pin, setPin] = useState<MapLocation | null>(initialPin ?? null);
  const [resolving, setResolving] = useState(false);
  const [moving, setMoving] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [cameraRequest, setCameraRequest] = useState<GoongCameraRequest | undefined>(() =>
    initialPin ? { id: 1, center: initialPin, zoom: 15 } : undefined,
  );
  const version = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);
  const [reverse] = useLazyQuery<{ reverseGeocode: { label: string; shortLabel?: string } | null }>(
    REVERSE_GEOCODE,
    { fetchPolicy: 'network-only' },
  );
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      version.current += 1;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  const dragging = useRef(false);
  const zoom = useRef(15);
  const previous = useRef(pin);
  const onCameraMove = useCallback(() => {
    if (dragging.current) return;
    dragging.current = true;
    version.current++;
    if (timer.current) clearTimeout(timer.current);
    setMoving(true);
    setResolving(false);
  }, []);
  const selectPoint = useCallback(
    (point: GoongCameraState['center']) => {
      if (!Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) return;
      dragging.current = false;
      previous.current = null;
      const request = ++version.current;
      if (timer.current) clearTimeout(timer.current);
      setPin({ ...point, label: '' });
      setMoving(false);
      setResolving(true);
      setLocationError(null);
      timer.current = setTimeout(async () => {
        try {
          const { data } = await reverse({ variables: point });
          if (!mounted.current || request !== version.current) return;
          const label = data?.reverseGeocode?.shortLabel || data?.reverseGeocode?.label;
          const resolved = {
            ...point,
            label: label || `${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}`,
          };
          previous.current = resolved;
          setPin(resolved);
          if (!label)
            setLocationError(
              'Chưa xác định được tên địa chỉ. Bạn có thể xác nhận tọa độ này hoặc chọn điểm khác.',
            );
        } catch {
          if (!mounted.current || request !== version.current) return;
          setPin({
            ...point,
            label: `${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}`,
          });
          setLocationError('Không lấy được tên địa chỉ. Bạn có thể chọn tọa độ này hoặc thử lại.');
        } finally {
          if (mounted.current && request === version.current) setResolving(false);
        }
      }, 350);
    },
    [reverse],
  );
  const onCameraIdle = useCallback(
    (state: GoongCameraState) => {
      zoom.current = state.zoom;
      if (!dragging.current) return;
      dragging.current = false;
      setMoving(false);
      const last = previous.current;
      if (
        last &&
        Math.abs(last.latitude - state.center.latitude) < 1e-7 &&
        Math.abs(last.longitude - state.center.longitude) < 1e-7
      )
        return;
      selectPoint(state.center);
    },
    [selectPoint],
  );
  const recenter = useCallback((point: GoongCameraState['center']) => {
    setCameraRequest((old) => ({ id: (old?.id ?? 0) + 1, center: point, zoom: zoom.current }));
  }, []);
  const resolveForConfirmation = useCallback(
    async (point: { latitude: number; longitude: number }): Promise<MapLocation | null> => {
      const request = ++version.current;
      if (timer.current) clearTimeout(timer.current);
      setResolving(true);
      try {
        const { data } = await reverse({ variables: point });
        if (!mounted.current || request !== version.current) return null;
        return {
          latitude: point.latitude,
          longitude: point.longitude,
          label:
            data?.reverseGeocode?.shortLabel || data?.reverseGeocode?.label || 'Vị trí hiện tại',
        };
      } catch {
        if (mounted.current && request === version.current)
          setLocationError('Không lấy được địa chỉ vị trí hiện tại. Vui lòng thử lại.');
        return null;
      } finally {
        if (mounted.current && request === version.current) setResolving(false);
      }
    },
    [reverse],
  );
  const locateAt = useCallback((point: { latitude: number; longitude: number }) => {
    if (!mounted.current) return;
    setCameraRequest((previous) => ({ center: point, zoom: 16, id: (previous?.id ?? 0) + 1 }));
  }, []);
  const fitRoute = useCallback((points: GoongCameraState['center'][]) => {
    if (points.length < 2) return;
    version.current++;
    if (timer.current) clearTimeout(timer.current);
    dragging.current = false;
    previous.current = null;
    setPin(null);
    setMoving(false);
    setResolving(false);
    setLocationError(null);
    let west = Infinity,
      south = Infinity,
      east = -Infinity,
      north = -Infinity;
    for (const { latitude, longitude } of points) {
      west = Math.min(west, longitude);
      south = Math.min(south, latitude);
      east = Math.max(east, longitude);
      north = Math.max(north, latitude);
    }
    setCameraRequest((previous) => ({
      bounds: [west, south, east, north],
      center: { latitude: (south + north) / 2, longitude: (west + east) / 2 },
      zoom: 8,
      id: (previous?.id ?? 0) + 1,
    }));
  }, []);
  const locateMe = useCallback(
    async (select = false) => {
      const current = version.current;
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (!mounted.current) return;
        if (permission.status !== 'granted') {
          setLocationError('Chưa cấp quyền vị trí. Bạn vẫn có thể chạm bản đồ để chọn điểm.');
          return;
        }
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!mounted.current) return;
        if (current !== version.current) return;
        const point = { latitude: location.coords.latitude, longitude: location.coords.longitude };
        if (select) selectPoint(point);
        setCameraRequest((previous) => ({ center: point, zoom: 16, id: (previous?.id ?? 0) + 1 }));
      } catch {
        if (mounted.current)
          setLocationError(
            'Không lấy được vị trí hiện tại. Hãy bật định vị hoặc chọn điểm thủ công.',
          );
      }
    },
    [selectPoint],
  );
  return {
    center,
    pin,
    resolving,
    moving,
    locationError,
    cameraRequest,
    onCameraIdle,
    recenter,
    selectPoint,
    onCameraMove,
    locateMe,
    locateAt,
    fitRoute,
    resolveForConfirmation,
  };
}
