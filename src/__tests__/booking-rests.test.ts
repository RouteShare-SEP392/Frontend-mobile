import { bookingRests } from '@/lib/booking-rests';
import type { TripDetailStop } from '@/types/trip-detail';

const stop = (
  id: string,
  sequenceOrder: number,
  arrival: string,
  departure: string,
): TripDetailStop => ({
  id,
  sequenceOrder,
  stopName: id,
  stopAddress: id,
  stopType: 'INTERMEDIATE_STOP',
  latitude: 10,
  longitude: 106,
  plannedArrivalTime: arrival,
  plannedDepartureTime: departure,
});

test('shows only scheduled rests overlapping the passenger interval in route order', () => {
  const stops = [
    stop('after', 4, '2026-10-22T11:00:00+07:00', '2026-10-22T11:15:00+07:00'),
    stop('middle', 2, '2026-10-22T09:00:00+07:00', '2026-10-22T09:15:00+07:00'),
    stop('before', 1, '2026-10-22T07:00:00+07:00', '2026-10-22T07:15:00+07:00'),
    stop('second', 3, '2026-10-22T10:00:00+07:00', '2026-10-22T10:10:00+07:00'),
  ];
  expect(
    bookingRests(stops, '2026-10-22T08:00:00+07:00', '2026-10-22T10:30:00+07:00').map(
      (item) => item.id,
    ),
  ).toEqual(['middle', 'second']);
});
test('excludes rests finished at pickup or starting exactly when the passenger alights', () => {
  const stops = [
    stop('before', 1, '2026-10-22T07:45:00+07:00', '2026-10-22T08:00:00+07:00'),
    stop('after', 2, '2026-10-22T09:00:00+07:00', '2026-10-22T09:15:00+07:00'),
  ];
  expect(bookingRests(stops, '2026-10-22T08:00:00+07:00', '2026-10-22T09:00:00+07:00')).toEqual([]);
});
