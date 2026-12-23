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
});

it('sends both car classes or only motorbikes and omits vehicle constraints for all', () => {
  const point = { latitude: 10, longitude: 106 };
  const input = (filter: 'CAR' | 'ALL' | 'MOTORBIKE') =>
    bookingSearchInput(point, { ...point, latitude: 11 }, '2030-01-01T01:00:00Z', 1, filter);
  expect(input('ALL')).not.toHaveProperty('vehicleTypes');
  expect(input('CAR').vehicleTypes).toEqual(['CAR_4_SEATS', 'CAR_7_SEATS']);
  expect(input('MOTORBIKE').vehicleTypes).toEqual(['MOTORBIKE']);
});
