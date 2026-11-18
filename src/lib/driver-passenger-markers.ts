import type { DriverMapBooking } from '@/types/driver-trip-summary';
import type { GoongMapMarker } from '@/components/map/goong-map.types';
import { mapColors } from '@/theme/colors';

const time = (value: string) =>
  new Date(value).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });
export function driverPassengerMarkers(bookings: readonly DriverMapBooking[]) {
  const groups = new Map<
    string,
    {
      latitude: number;
      longitude: number;
      entries: { kind: 'pickup' | 'dropoff'; detail: string; at: string }[];
    }
  >();
  let missingPoints = 0;
  for (const booking of bookings) {
    for (const kind of ['pickup', 'dropoff'] as const) {
      const latitude = booking[`${kind}Latitude`],
        longitude = booking[`${kind}Longitude`];
      if (
        latitude == null ||
        longitude == null ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 ||
        Math.abs(longitude) > 180
      ) {
        missingPoints++;
        continue;
      }
      const key = `${latitude.toFixed(6)},${longitude.toFixed(6)}`;
      const group = groups.get(key) ?? { latitude, longitude, entries: [] };
      const at = kind === 'pickup' ? booking.plannedPickupTime : booking.plannedDropoffTime;
      const action = kind === 'pickup' ? 'Đón' : 'Trả';
      group.entries.push({
        kind,
        at,
        detail: `${booking.passengerName} · ${booking.seatsBooked} chỗ\n${action} ${time(at)} · ${booking[`${kind}Label`]}`,
      });
      groups.set(key, group);
    }
  }
  const markers: GoongMapMarker[] = [...groups.entries()].map(([key, group]) => {
    const pickups = group.entries.filter((entry) => entry.kind === 'pickup').length;
    const mixed = pickups > 0 && pickups < group.entries.length;
    // Hollow dark rings keep passengers' own stops distinct from amber rest stops and
    // from the trip's filled origin dot / destination pin.
    return {
      id: `passenger:${key}`,
      variant: 'ring',
      latitude: group.latitude,
      longitude: group.longitude,
      color: mixed
        ? mapColors.passengerMixed
        : pickups
          ? mapColors.passengerPickup
          : mapColors.passengerDropoff,
      label: '',
      role: 'waypoint',
      title: `${mixed ? 'Đón / trả khách' : pickups ? 'Đón khách' : 'Trả khách'} · ${group.entries.length} lượt`,
      detail: [...group.entries]
        .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
        .map((entry) => entry.detail)
        .join('\n\n'),
    };
  });
  return { markers, missingPoints };
}
