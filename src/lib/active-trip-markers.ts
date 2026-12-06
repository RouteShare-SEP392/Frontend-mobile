import type { GoongMapMarker } from '@/components/map/goong-map.types';
import type { ActivePosition, ActiveTripView } from '@/types/active-trip';
import { mapColors } from '@/theme/colors';
import { currentVehiclePosition, groupMilestones } from './active-trip-presentation';
type MarkerView = Pick<
  ActiveTripView,
  'role' | 'position' | 'milestones' | 'gpsMaxAgeSeconds' | 'boardedAt' | 'vehicleType'
>;
const validBearing = (v: number | null | undefined) =>
  v != null && Number.isFinite(v) && v >= 0 && v <= 360 ? v : undefined;
export function buildActiveTripMarkers(
  view: MarkerView,
  local: ActivePosition | null,
  now: number,
): GoongMapMarker[] {
  const passenger = view.role === 'PASSENGER';
  // A passenger keeps their own pickup pin for the whole ride (car, pickup and destination are
  // always on their map); the driver's map drops a pickup once that passenger has boarded.
  const milestones = passenger
    ? view.milestones
    : view.milestones.filter((m) => !(view.boardedAt && m.type === 'PICKUP'));
  const restNumbers = new Map(
    milestones
      .filter((milestone) => milestone.type === 'REST')
      .sort((a, b) => a.routeMeters - b.routeMeters)
      .map((milestone, index) => [milestone.id, String(index + 1)]),
  );
  const markers: GoongMapMarker[] = groupMilestones(milestones).map((g) => {
    const type = g.items[0].type;
    const isPickup = type === 'PICKUP';
    const isEnd = type === 'DROPOFF' || type === 'DESTINATION';
    return {
      ...g.items[0],
      variant: passenger
        ? 'pin'
        : isPickup
          ? 'driver-pickup'
          : type === 'DROPOFF'
            ? 'driver-dropoff'
            : 'itinerary',
      role:
        passenger && isPickup
          ? 'origin'
          : (passenger && isEnd) || type === 'DESTINATION'
            ? 'destination'
            : 'waypoint',
      label: !passenger && type === 'REST' ? (restNumbers.get(g.items[0].id) ?? '') : '',
      color: isPickup ? mapColors.pickup : isEnd ? mapColors.dropoff : mapColors.rest,
      title: passenger
        ? isPickup
          ? 'Điểm đón của bạn'
          : isEnd
            ? 'Điểm đến của bạn'
            : 'Điểm dừng'
        : g.items
            .map(
              (m) =>
                `${m.type === 'PICKUP' ? 'Đón' : m.type === 'DROPOFF' ? 'Trả' : m.type === 'DESTINATION' ? 'Kết thúc chuyến ·' : 'Điểm nghỉ ·'} ${m.passengerName ?? m.label}`,
            )
            .join(' · '),
    };
  });
  const vehicle = currentVehiclePosition(view.position, view.gpsMaxAgeSeconds, now);
  const own = currentVehiclePosition(local, view.gpsMaxAgeSeconds, now);
  if (vehicle && passenger)
    markers.push({
      ...vehicle,
      bearing: validBearing(vehicle.bearing),
      id: 'vehicle',
      variant: 'vehicle',
      vehicleType: view.vehicleType,
      color: mapColors.user,
      title: 'Vị trí xe cập nhật gần nhất',
    });
  if (own && (view.role === 'DRIVER' || !view.boardedAt))
    markers.push({
      ...own,
      bearing: view.role === 'DRIVER' ? validBearing(own.bearing) : undefined,
      id: 'me',
      variant: view.role === 'DRIVER' ? 'navigation' : 'user',
      vehicleType: view.role === 'DRIVER' ? view.vehicleType : undefined,
      color: mapColors.user,
      title: 'Vị trí hiện tại của bạn',
    });
  return markers;
}
export function activeTripCamera(view: MarkerView, local: ActivePosition | null, now: number) {
  const vehicle = currentVehiclePosition(view.position, view.gpsMaxAgeSeconds, now);
  const own = currentVehiclePosition(local, view.gpsMaxAgeSeconds, now);
  const pickup = view.milestones.find((m) => m.type === 'PICKUP');
  const center =
    (view.role === 'DRIVER' ? own : vehicle) ??
    (!view.boardedAt ? own : null) ??
    pickup ??
    view.milestones[0];
  if (!center) return null;
  if (view.role === 'PASSENGER' && !view.boardedAt && pickup) {
    const target = vehicle ?? own ?? pickup;
    // A minimum span prevents coincident markers from over-zooming.
    const west = Math.min(target.longitude, pickup.longitude),
      east = Math.max(target.longitude, pickup.longitude);
    const south = Math.min(target.latitude, pickup.latitude),
      north = Math.max(target.latitude, pickup.latitude);
    const dx = Math.max(0.0005, (east - west) * 0.12),
      dy = Math.max(0.0005, (north - south) * 0.12);
    return {
      center: { latitude: (south + north) / 2, longitude: (west + east) / 2 },
      zoom: 16,
      bearing: 0,
      bounds: [west - dx, south - dy, east + dx, north + dy] as [number, number, number, number],
    };
  }
  return {
    center: { latitude: center.latitude, longitude: center.longitude },
    zoom: 16,
    bearing: validBearing((view.role === 'DRIVER' ? own : vehicle)?.bearing) ?? 0,
  };
}
