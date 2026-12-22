import { useCallback, useRef, useState } from 'react';
import type { GeoAddress } from '@/types/trip';
import type { PublishWaypointDraft } from '@/types/publish-trip';
export const MAX_PUBLISH_WAYPOINTS = 5;
export function usePublishWaypoints(invalidateRoute: () => void) {
  const [waypoints, setWaypoints] = useState<PublishWaypointDraft[]>([]);
  const current = useRef(waypoints);
  const nextId = useRef(0);
  const addWaypoint = useCallback(
    (location: GeoAddress, index = current.current.length) => {
      if (current.current.length >= MAX_PUBLISH_WAYPOINTS) return;
      const value = { id: `waypoint-${++nextId.current}`, location };
      current.current = [...current.current];
      current.current.splice(index, 0, value);
      setWaypoints(current.current);
      invalidateRoute();
    },
    [invalidateRoute],
  );
  const updateWaypoint = useCallback(
    (id: string, location: GeoAddress) => {
      const previous = current.current.find((p) => p.id === id)?.location;
      if (!previous) return;
      current.current = current.current.map((p) => (p.id === id ? { ...p, location } : p));
      setWaypoints(current.current);
      if (previous.latitude !== location.latitude || previous.longitude !== location.longitude)
        invalidateRoute();
    },
    [invalidateRoute],
  );
  const removeWaypoint = useCallback(
    (id: string) => {
      if (!current.current.some((p) => p.id === id)) return;
      current.current = current.current.filter((p) => p.id !== id);
      setWaypoints(current.current);
      invalidateRoute();
    },
    [invalidateRoute],
  );
  const moveWaypoint = useCallback(
    (id: string, delta: -1 | 1) => {
      const index = current.current.findIndex((p) => p.id === id),
        target = index + delta;
      if (index < 0 || target < 0 || target >= current.current.length) return;
      const values = [...current.current];
      [values[index], values[target]] = [values[target], values[index]];
      current.current = values;
      setWaypoints(values);
      invalidateRoute();
    },
    [invalidateRoute],
  );
  const setWaypointDeparture = useCallback((id: string, departureIso: string | undefined) => {
    current.current = current.current.map((p) => (p.id === id ? { ...p, departureIso } : p));
    setWaypoints(current.current);
  }, []);
  const resetWaypoints = useCallback(() => {
    current.current = [];
    setWaypoints([]);
    invalidateRoute();
  }, [invalidateRoute]);
  const restoreWaypoints = useCallback(
    (values: PublishWaypointDraft[]) => {
      current.current = values;
      setWaypoints(values);
      invalidateRoute();
    },
    [invalidateRoute],
  );
  return {
    restoreWaypoints,
    resetWaypoints,
    waypoints,
    addWaypoint,
    updateWaypoint,
    removeWaypoint,
    moveWaypoint,
    setWaypointDeparture,
  };
}
