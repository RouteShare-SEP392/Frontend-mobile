import { organizeMyTrips } from '@/lib/my-trip-list';
import { BookingStatus } from '@/types';
import type { MyBooking } from '@/types/booking';
import type { PublishedTrip } from '@/types/published-trip';

const now = Date.parse('2026-10-17T16:30:00Z');
const booked = (id: string, departureAt: string, status = BookingStatus.CONFIRMED) =>
  ({ id, departureAt, status }) as MyBooking;
const posted = (id: string, departureTime: string, status: PublishedTrip['status'] = 'PUBLISHED') =>
  ({ id, departureTime, status }) as PublishedTrip;
it('mixes driver and passenger trips in departure order and separates today from the next seven dates', () => {
  const result = organizeMyTrips(
    [
      posted('late', '2026-10-17T16:00:00Z'),
      posted('seventh', '2026-10-24T16:59:00Z'),
      posted('outside', '2026-10-24T17:00:00Z'),
      posted('overnight', '2026-10-16T16:00:00Z', 'IN_PROGRESS'),
    ],
    [booked('early', '2026-10-17T01:00:00Z'), booked('tomorrow', '2026-10-17T17:00:00Z')],
    now,
  );
  expect(result.today.map((item) => item.id)).toEqual(['booking-early', 'published-late']);
  expect(result.upcoming.map((item) => item.id)).toEqual(['booking-tomorrow', 'published-seventh']);
  expect(result.ongoing.map((item) => item.id)).toEqual(['published-overnight']);
});
it('keeps cancelled future trips and expired published trips in history without duplicating booking entries', () => {
  const cancelled = booked('cancelled', '2026-10-19T01:00:00Z', BookingStatus.CANCELLED);
  const result = organizeMyTrips(
    [posted('expired', '2026-10-17T01:00:00Z', 'EXPIRED')],
    [cancelled, cancelled],
    now,
  );
  expect(result.upcoming).toHaveLength(0);
  expect(result.history.map((item) => item.id)).toEqual(['booking-cancelled', 'published-expired']);
});
