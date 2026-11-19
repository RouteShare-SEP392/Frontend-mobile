import { useEffect, useRef, useState } from 'react';

export type SmoothedPoint = { latitude: number; longitude: number; bearing?: number };

/** Larger moves (first fix, GPS jump, different trip) snap instead of sliding across the map. */
const SNAP_METERS = 500;
/** ~30 fps is smooth for a marker and keeps map re-renders cheap. */
const FRAME_MS = 33;

function distanceMeters(a: SmoothedPoint, b: SmoothedPoint) {
  const dLat = (b.latitude - a.latitude) * 111_320;
  const dLng = (b.longitude - a.longitude) * 111_320 * Math.cos((a.latitude * Math.PI) / 180);
  return Math.hypot(dLat, dLng);
}

/** Interpolate along the shorter arc so 350° → 10° turns 20°, not 340°. */
export function lerpBearing(from: number, to: number, t: number) {
  const delta = ((to - from + 540) % 360) - 180;
  return (from + delta * t + 360) % 360;
}

/**
 * Glides a live marker from its last shown position to each new GPS fix, the way ride apps
 * move the car between location updates instead of jumping.
 */
export function useSmoothedPosition(
  target: SmoothedPoint | null,
  durationMs = 1500,
): SmoothedPoint | null {
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);
  const lat = target?.latitude;
  const lng = target?.longitude;
  const bearing = target?.bearing;

  useEffect(() => {
    const next = lat == null || lng == null ? null : { latitude: lat, longitude: lng, bearing };
    const from = shownRef.current;
    const show = (point: SmoothedPoint | null) => {
      shownRef.current = point;
      setShown(point);
    };
    if (!next || !from || distanceMeters(from, next) > SNAP_METERS) {
      if (
        next?.latitude !== from?.latitude ||
        next?.longitude !== from?.longitude ||
        next?.bearing !== from?.bearing
      )
        show(next);
      return;
    }
    if (
      from.latitude === next.latitude &&
      from.longitude === next.longitude &&
      from.bearing === next.bearing
    )
      return;

    const start = Date.now();
    let lastPaint = 0;
    let frame = 0;
    const tick = () => {
      const now = Date.now();
      const t = Math.min(1, (now - start) / durationMs);
      if (t === 1 || now - lastPaint >= FRAME_MS) {
        lastPaint = now;
        const eased = t * (2 - t);
        show({
          latitude: from.latitude + (next.latitude - from.latitude) * eased,
          longitude: from.longitude + (next.longitude - from.longitude) * eased,
          bearing:
            next.bearing == null
              ? undefined
              : from.bearing == null
                ? next.bearing
                : lerpBearing(from.bearing, next.bearing, eased),
        });
      }
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [lat, lng, bearing, durationMs]);

  return shown;
}
