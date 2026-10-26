import { useState } from 'react';
import type { ActivePosition, ActiveTripView } from '@/types/active-trip';
import { currentVehiclePosition } from '@/lib/active-trip-presentation';
import { decodePolyline } from '@/utils/decode-polyline';

type Frame = { key: string; route: string; heading: number; anchor: ActivePosition | null };
const points = (line?: string | null) => {
  try {
    return decodePolyline(line ?? '');
  } catch {
    return [];
  }
};
/** Presentation only: never authorize an action or infer boarding from this state. */
export function useActiveMapRoute(view: ActiveTripView, local: ActivePosition | null, now: number) {
  const key = `${view.viewerId}:${view.tripId}:${view.bookingId ?? ''}:${view.role}`;
  const position = currentVehiclePosition(
    view.role === 'DRIVER' ? local : view.position,
    view.gpsMaxAgeSeconds,
    now,
  );
  const reliable =
    view.positionQuality === 'USABLE' &&
    !!currentVehiclePosition(view.position, view.gpsMaxAgeSeconds, now);
  const [stored, setStored] = useState<Frame>({
    key,
    route: view.routePolyline ?? '',
    heading: 0,
    anchor: null,
  });
  const base =
    stored.key === key
      ? stored
      : { key, route: view.routePolyline ?? '', heading: 0, anchor: null };
  const route = reliable ? (view.routePolyline ?? '') : base.route;
  const a = base.anchor;
  const moved =
    position &&
    (!a ||
      Math.hypot(
        (position.latitude - a.latitude) * 111320,
        (position.longitude - a.longitude) * 111320 * Math.cos((position.latitude * Math.PI) / 180),
      ) >= 3);
  let heading = base.heading;
  if (moved) {
    if (
      position.bearing != null &&
      Number.isFinite(position.bearing) &&
      position.bearing >= 0 &&
      position.bearing <= 360
    )
      heading = position.bearing;
    else if (reliable) {
      const [start, end] = points(route);
      if (start && end)
        heading =
          ((Math.atan2(
            (end.longitude - start.longitude) * Math.cos((start.latitude * Math.PI) / 180),
            end.latitude - start.latitude,
          ) *
            180) /
            Math.PI +
            360) %
          360;
    }
  }
  const anchor = moved ? position : base.anchor;
  if (
    stored.key !== key ||
    stored.route !== route ||
    stored.heading !== heading ||
    stored.anchor !== anchor
  )
    setStored({ key, route, heading, anchor });
  return { route, heading };
}
