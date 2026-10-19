import { BookingStatus } from '@/types';
import type { MyBooking } from '@/types/booking';
import type { PublishedTrip } from '@/types/published-trip';
import { isWithinTripHorizon, vietnamDayKey } from './trip-calendar';

export type MyTripEntry =
  | { kind: 'published'; id: string; departureAt: string; trip: PublishedTrip }
  | { kind: 'booking'; id: string; departureAt: string; booking: MyBooking };

export function organizeMyTrips(
  published: PublishedTrip[],
  bookings: MyBooking[],
  now = Date.now(),
) {
  const today: MyTripEntry[] = [],
    upcoming: MyTripEntry[] = [],
    ongoing: MyTripEntry[] = [],
    history: MyTripEntry[] = [];
  const entries: MyTripEntry[] = [
    ...published.map((trip): MyTripEntry => ({
      kind: 'published',
      id: `published-${trip.id}`,
      departureAt: trip.departureTime,
      trip,
    })),
    ...bookings.map((booking): MyTripEntry => ({
      kind: 'booking',
      id: `booking-${booking.id}`,
      departureAt: booking.departureAt,
      booking,
    })),
  ];
  const seen = new Set<string>();
  for (const item of entries) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    const status = item.kind === 'published' ? item.trip.status : item.booking.status;
    if (status === 'IN_PROGRESS') {
      ongoing.push(item);
      continue;
    }
    const active =
      item.kind === 'published'
        ? status === 'PUBLISHED'
        : status === BookingStatus.PENDING || status === BookingStatus.CONFIRMED;
    if (!active) {
      if (status !== 'DRAFT') history.push(item);
    } else if (isWithinTripHorizon(item.departureAt, now)) {
      (vietnamDayKey(item.departureAt) === vietnamDayKey(now) ? today : upcoming).push(item);
    }
  }
  const ascending = (a: MyTripEntry, b: MyTripEntry) =>
    Date.parse(a.departureAt) - Date.parse(b.departureAt) || a.id.localeCompare(b.id);
  today.sort(ascending);
  upcoming.sort(ascending);
  ongoing.sort(ascending);
  history.sort((a, b) => -ascending(a, b));
  return { today, upcoming, ongoing, history };
}

export interface MyTripSection {
  title: string;
  data: MyTripEntry[];
}
export function groupTripDays(items: MyTripEntry[]): MyTripSection[] {
  const groups = new Map<string, MyTripEntry[]>();
  for (const item of items) {
    const key = vietnamDayKey(item.departureAt);
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }
  return [...groups].map(([key, data]) => ({
    title: new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(`${key}T00:00:00+07:00`)),
    data,
  }));
}
