import { selectUpcomingTrips } from '@/lib/home-upcoming';
import type { BookingApi } from '@/types/booking-api';
import type { PublishedTrip } from '@/types/published-trip';
const passenger = (id: string, at: string) =>
  ({
    id,
    status: 'CONFIRMED',
    plannedPickupTime: at,
    pickupLabel: 'B',
    dropoffLabel: 'C',
    seatsBooked: 1,
    driverDisplayName: 'An',
  }) as BookingApi;
const driver = (id: string, at: string) =>
  ({
    id,
    departureTime: at,
    status: 'PUBLISHED',
    totalSeatsOffered: 3,
    stops: [
      { sequenceOrder: 0, stopName: 'A' },
      { sequenceOrder: 1, stopName: 'D' },
    ],
  }) as PublishedTrip;
it('mixes both roles, includes later today, and sorts by departure instead of creation order', () => {
  const result = selectUpcomingTrips(
    [passenger('p', '2026-10-21T16:00:00+07:00')],
    [driver('d', '2026-10-21T15:00:00+07:00'), driver('past', '2026-10-21T10:00:00+07:00')],
    { d: 2 },
    Date.parse('2026-10-21T14:00:00+07:00'),
  );
  expect(result.map((t) => [t.id, t.kind])).toEqual([
    ['d', 'driver'],
    ['p', 'passenger'],
  ]);
  expect(result[0].pendingCount).toBe(2);
});
it('excludes expired pending requests and cancelled trips', () => {
  const pending = {
    ...passenger('expired', '2026-10-21T17:00:00+07:00'),
    status: 'PENDING',
    expiresAt: '2026-10-21T13:00:00+07:00',
  } as BookingApi;
  expect(
    selectUpcomingTrips(
      [pending],
      [{ ...driver('cancelled', '2026-10-21T17:00:00+07:00'), status: 'CANCELLED' }],
      {},
      Date.parse('2026-10-21T14:00:00+07:00'),
    ),
  ).toEqual([]);
});

it.each([
  [-900_001, false],
  [-900_000, true],
  [0, true],
  [899_999, true],
  [900_000, undefined],
])(
  'applies the driver start window at offset %i ms without extending passenger pickup',
  (offset, canStart) => {
    const departure = '2026-10-21T15:00:00+07:00';
    const trips = selectUpcomingTrips(
      [passenger('p', departure)],
      [driver('d', departure)],
      undefined,
      Date.parse(departure) + offset,
    );
    expect(trips.find((t) => t.id === 'd')?.canStart).toBe(canStart);
    expect(trips.some((t) => t.id === 'p')).toBe(offset < 0);
  },
);

it('keeps the server recurring flag on upcoming passenger and driver cards', () => {
  const at = '2026-10-21T16:00:00+07:00';
  const trips = selectUpcomingTrips(
    [{ ...passenger('recurring-passenger', at), isRecurringTrip: true }, passenger('single', at)],
    [{ ...driver('recurring-driver', at), recurringTemplateId: 'template' }],
    undefined,
    Date.parse('2026-10-21T14:00:00+07:00'),
  );
  expect(trips.map(({ id, isRecurring }) => [id, isRecurring])).toEqual([
    ['recurring-driver', true],
    ['recurring-passenger', true],
    ['single', false],
  ]);
});
