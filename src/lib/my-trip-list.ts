import { BookingStatus } from '@/types';
import type { MyBooking } from '@/types/booking';
import type { PublishedTrip } from '@/types/published-trip';
import { isWithinTripHorizon, tripDateWeekdayLabel, vietnamDayKey } from './trip-calendar';

const DAY_MS = 86400000;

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
/** "Hôm nay" and "Hôm qua" for the two most recent days; other days use the weekday date. */
export function historyDayTitle(dayKey: string, now = Date.now()): string {
  if (dayKey === vietnamDayKey(now)) return 'Hôm nay';
  if (dayKey === vietnamDayKey(now - DAY_MS)) return 'Hôm qua';
  return tripDateWeekdayLabel(dayKey);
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
    title: historyDayTitle(key),
    data,
  }));
}

/** Outcome bucket for history filters. REJECTED bookings are grouped with cancellations. */
export type HistoryOutcome = 'COMPLETED' | 'CANCELLED' | 'EXPIRED';

export function outcomeForStatus(status: string): HistoryOutcome {
  if (status === 'COMPLETED') return 'COMPLETED';
  if (status === 'EXPIRED') return 'EXPIRED';
  return 'CANCELLED';
}

export function historyOutcome(entry: MyTripEntry): HistoryOutcome {
  return outcomeForStatus(entry.kind === 'published' ? entry.trip.status : entry.booking.status);
}

export type HistoryRow =
  | { type: 'entry'; id: string; entry: MyTripEntry }
  | { type: 'recurring'; id: string; entries: MyTripEntry[] };

function recurringCancelledKey(entry: MyTripEntry): string | null {
  if (entry.kind !== 'published') return null;
  const { recurringTemplateId, status } = entry.trip;
  return recurringTemplateId && status === 'CANCELLED' ? recurringTemplateId : null;
}

/** Collapses consecutive cancelled occurrences of the same recurring template into one row. */
export function collapseHistoryRows(items: MyTripEntry[]): HistoryRow[] {
  const runs: { key: string | null; items: MyTripEntry[] }[] = [];
  for (const item of items) {
    const key = recurringCancelledKey(item);
    const last = runs[runs.length - 1];
    if (key && last && last.key === key) last.items.push(item);
    else runs.push({ key, items: [item] });
  }
  return runs.flatMap((run): HistoryRow[] =>
    run.key && run.items.length > 1
      ? [{ type: 'recurring', id: `recurring-${run.key}-${run.items[0].id}`, entries: run.items }]
      : run.items.map((entry) => ({ type: 'entry', id: entry.id, entry })),
  );
}
