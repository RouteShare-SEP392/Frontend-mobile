import { useCallback, useMemo, useEffect } from 'react';
import { AppState } from 'react-native';
import { useGoongMapPicker } from './use-goong-map-picker';
import { nearestRoutePoint, parseAllowedArea, isPointInAllowedArea } from '@/lib/route-proximity';
import type { WaypointRouteContext, GoongCoordinate } from '@/components/map/goong-map.types';
import type { MapLocation } from '@/constants/map-locations';
const ROAD_SUGGESTION_MIN_METERS = 30;

export function useWaypointMapPicker(context?: WaypointRouteContext, initial?: MapLocation) {
  const picker = useGoongMapPicker(
    initial ??
      (context
        ? {
            ...context.points[Math.floor(context.points.length / 2)],
            label: 'Chọn điểm dừng',
          }
        : undefined),
    context ? initial : undefined,
  );
  const livePoint = picker.pin;
  const restricted = Boolean(context && context.maxWaypointDistanceMeters !== 0);
  const raw = restricted ? context?.allowedAreaGeoJson : undefined;
  const points = restricted ? context?.points : undefined;
  const area = useMemo(() => {
    try {
      return raw ? parseAllowedArea(raw) : undefined;
    } catch {
      return undefined;
    }
  }, [raw]);
  const nearest = useMemo(() => {
    try {
      return points && livePoint ? nearestRoutePoint(livePoint, points) : null;
    } catch {
      return null;
    }
  }, [points, livePoint]);
  const inRange =
    !restricted || Boolean(area && livePoint && isPointInAllowedArea(livePoint, area));
  const suggestion =
    context &&
    area &&
    nearest &&
    !picker.moving &&
    !picker.resolving &&
    nearest.distanceMeters >= ROAD_SUGGESTION_MIN_METERS &&
    nearest.distanceMeters <= context.maxWaypointDistanceMeters &&
    isPointInAllowedArea(nearest.point, area)
      ? nearest
      : null;
  const validateConfirmation = useCallback(
    (point: GoongCoordinate) => {
      if (restricted && (!area || !isPointInAllowedArea(point, area))) {
        return false;
      }
      return true;
    },
    [restricted, area],
  );
  return {
    picker,
    livePoint,
    area,
    nearest,
    suggestion,
    inRange,
    onCameraIdle: picker.onCameraIdle,
    validateConfirmation,
  };
}
/** Cập nhật policy theo chu kỳ khi picker foreground; tuyệt đối không query theo frame pan. */
export function useWaypointPolicyRefresh(
  open: boolean,
  confirmed: boolean,
  refresh: () => Promise<unknown>,
) {
  useEffect(() => {
    if (!open || !confirmed) return;
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') void refresh();
    }, 30000);
    return () => clearInterval(timer);
  }, [open, confirmed, refresh]);
}
