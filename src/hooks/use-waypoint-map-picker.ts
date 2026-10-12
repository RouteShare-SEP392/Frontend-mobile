import { useCallback, useMemo, useState, useEffect } from 'react';
import { AppState } from 'react-native';
import { useGoongMapPicker } from './use-goong-map-picker';
import { nearestRoutePoint, parseAllowedArea, isPointInAllowedArea } from '@/lib/route-proximity';
import type {
  WaypointRouteContext,
  GoongCoordinate,
  GoongCameraState,
} from '@/components/map/goong-map.types';
import type { MapLocation } from '@/constants/map-locations';
export function useWaypointMapPicker(context?: WaypointRouteContext, initial?: MapLocation) {
  const picker = useGoongMapPicker(
    initial ??
      (context
        ? {
            ...context.points[Math.floor(context.points.length / 2)],
            label: 'Chọn điểm nghỉ trên tuyến',
          }
        : undefined),
  );
  const [livePoint, setLivePoint] = useState<GoongCoordinate | null>(initial ?? null);
  const raw = context?.allowedAreaGeoJson,
    points = context?.points,
    resolveIdle = picker.onCameraIdle;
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
  const inRange = !context || Boolean(area && livePoint && isPointInAllowedArea(livePoint, area));
  const onCameraIdle = useCallback(
    (state: GoongCameraState) => {
      setLivePoint(state.center);
      resolveIdle(state);
    },
    [resolveIdle],
  );
  const validateConfirmation = useCallback(
    (point: GoongCoordinate) => {
      if (context && (!area || !isPointInAllowedArea(point, area))) {
        setLivePoint(point);
        return false;
      }
      return true;
    },
    [context, area],
  );
  return {
    picker,
    livePoint,
    area,
    nearest,
    inRange,
    onCameraIdle,
    onPickerPositionChange: setLivePoint,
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
