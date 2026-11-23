import { driverPassengerMarkers } from '@/lib/driver-passenger-markers';
import type { DriverMapBooking } from '@/types/driver-trip-summary';
import { mapColors } from '@/theme/colors';
const booking = (id: string, name: string): DriverMapBooking => ({
  id,
  passengerName: name,
  seatsBooked: 1,
  pickupLabel: 'Điểm đón',
  dropoffLabel: 'Điểm trả',
  pickupLatitude: 10,
  pickupLongitude: 106,
  dropoffLatitude: 10.1,
  dropoffLongitude: 106.1,
  plannedPickupTime: '2026-10-21T15:00:00Z',
  plannedDropoffTime: '2026-10-21T15:30:00Z',
});
it('groups coincident stops and preserves every passenger, party size and scheduled time', () => {
  const { markers } = driverPassengerMarkers([booking('a', 'An'), booking('b', 'Bình')]);
  expect(markers).toHaveLength(2);
  expect(markers[0]).toMatchObject({ label: '', role: 'waypoint', color: mapColors.pickup });
  expect(markers[0].detail).toContain('An · 1 chỗ');
  expect(markers[0].detail).toContain('Bình · 1 chỗ');
  expect(markers[0].detail).toContain('22:00');
  expect(markers[1].color).toBe(mapColors.dropoff);
});
it('includes all confirmed bookings beyond the visible list page', () => {
  const rows = Array.from({ length: 25 }, (_, i) => ({
    ...booking(String(i), 'Khách'),
    pickupLatitude: 10 + i / 1000,
  }));
  expect(driverPassengerMarkers(rows).markers).toHaveLength(26);
});
it('omits invalid coordinates without substituting the driver endpoints', () => {
  const { markers, missingPoints } = driverPassengerMarkers([
    { ...booking('a', 'An'), pickupLatitude: null },
  ]);
  expect(markers).toHaveLength(1);
  expect(missingPoints).toBe(1);
  expect(markers[0].latitude).toBe(10.1);
});

it('uses distinct driver pickup and dropoff pins at the saved coordinates', () => {
  const { markers } = driverPassengerMarkers([booking('a', 'An')]);
  expect(markers.map((m) => m.variant)).toEqual(['driver-pickup', 'driver-dropoff']);
});
