import { adaptBookingMatch, bookingSearchInput } from '@/lib/booking-api-adapter';

describe('booking search contract', () => {
  const match = {
    pickupTripLegId: 'ab',
    pickupFraction: '0.250000000',
    pickupLatitude: 10,
    pickupLongitude: 106,
    plannedPickupTime: '2030-01-01T01:00:00Z',
    dropoffTripLegId: 'bc',
    dropoffFraction: '0.750000000',
    dropoffLatitude: 11,
    dropoffLongitude: 107,
    plannedDropoffTime: '2030-01-01T02:00:00Z',
    availableSeatsOnSegment: 1,
  };

  it('retains all matched positions and uses the interval seat count', () => {
    expect(adaptBookingMatch({ ...match, trip: { availableSeats: 4 } })).toEqual(match);
  });

  it('lets backend settings choose both radii and the time window', () => {
    expect(
      bookingSearchInput(
        { latitude: 10, longitude: 106 },
        { latitude: 11, longitude: 107 },
        '2030-01-01T00:00:00Z',
        1,
      ),
    ).toEqual({
      origin: { latitude: 10, longitude: 106 },
      destination: { latitude: 11, longitude: 107 },
      departureTime: '2030-01-01T00:00:00Z',
      seatsNeeded: 1,
    });
  });

  it('rejects malformed route coordinates', () => {
    expect(() => adaptBookingMatch({ ...match, pickupLatitude: 100 })).toThrow();
  });

  it.each([
    ['MOTORBIKE', ['MOTORBIKE']],
    ['CAR', ['CAR_4_SEATS', 'CAR_7_SEATS']],
  ] as const)('sends %s to the server before results are limited', (filter, vehicleTypes) => {
    const input = bookingSearchInput(
      { latitude: 10, longitude: 106 },
      { latitude: 11, longitude: 107 },
      '2030-01-01T00:00:00Z',
      1,
      filter,
    );
    expect(input.vehicleTypes).toEqual(vehicleTypes);
  });
});

it('widens only on request and keeps endpoints, seats and vehicle', () => {
  const a = { latitude: 10, longitude: 106 },
    b = { latitude: 11, longitude: 107 };
  const base = bookingSearchInput(a, b, '2030-01-01T01:00:00Z', 2, 'CAR');
  expect(bookingSearchInput(a, b, base.departureTime, 2, 'CAR', true)).toEqual({
    ...base,
    timeWindowMinutes: 360,
    maxPickupRadiusKm: 5,
    maxDropoffRadiusKm: 5,
  });
});
