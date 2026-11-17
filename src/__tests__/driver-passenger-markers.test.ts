import { driverPassengerMarkers } from '@/lib/driver-passenger-markers';
import type { DriverMapBooking } from '@/types/driver-trip-summary';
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
  expect(markers[0]).toMatchObject({ label: '', role: 'waypoint', color: '#2563eb' });
  expect(markers[0].detail).toContain('An · 1 chỗ');
  expect(markers[0].detail).toContain('Bình · 1 chỗ');
  expect(markers[0].detail).toContain('22:00');
  expect(markers[1].color).toBe('#7c3aed');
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

describe('passenger stop presentation', () => {
  const { routeMarkerPresentation } = jest.requireActual('@/lib/route-marker-presentation');

  it('marks passenger pickups/dropoffs as hollow passenger dots, centred on the point', () => {
    const { markers } = driverPassengerMarkers([
      {
        passengerName: 'An',
        seatsBooked: 1,
        pickupLatitude: 10.8,
        pickupLongitude: 106.7,
        dropoffLatitude: 10.9,
        dropoffLongitude: 106.8,
        plannedPickupTime: '2026-11-20T00:00:00Z',
        plannedDropoffTime: '2026-11-20T01:00:00Z',
        pickupLabel: 'A',
        dropoffLabel: 'B',
      } as never,
    ]);
    expect(markers).toHaveLength(2);
    for (const marker of markers) {
      expect(marker.stopKind).toBe('passenger');
      expect(routeMarkerPresentation({ ...marker, variant: 'itinerary' })).toMatchObject({
        kind: 'passenger',
        anchor: 'center',
      });
    }
  });

  it('keeps trip rest stops yellow and the trip ends as dot and pin', () => {
    expect(
      routeMarkerPresentation({
        role: 'waypoint',
        variant: 'itinerary',
        label: '1',
        color: '#d97706',
      }).kind,
    ).toBe('rest');
    expect(routeMarkerPresentation({ role: 'origin', variant: 'itinerary' }).kind).toBe('origin');
    expect(routeMarkerPresentation({ role: 'destination', variant: 'itinerary' }).kind).toBe(
      'destination',
    );
  });
});
