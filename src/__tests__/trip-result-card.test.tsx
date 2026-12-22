import React from 'react';
import { render } from '@testing-library/react-native';
import { TripResultCard } from '@/components/results/trip-result-card';
import type { TripResult } from '@/types/trip-result';

jest.mock('@/components/fare-breakdown/estimated-fare', () => ({ EstimatedFare: () => null }));
const date = new Date('2026-12-01T00:00:00Z');
const trip = {
  id: 'trip',
  driver: { name: 'An', initials: 'A', vehicleName: 'Honda Wave' },
  departureAt: date.toISOString(),
  departureTime: '07:00',
  vehicleType: 'MOTORBIKE',
  nearestPickup: { label: 'Bến A', distanceKm: 0.2 },
  requestedPickupLabel: 'Điểm D',
  pickupWalk: { meters: 350, seconds: 280 },
  dropoffAccessDistanceKm: 0.5,
  totalDistanceKm: 30,
  availableSeats: 2,
  fareEstimate: { payable: '20000', details: { distanceMeters: 4200 } },
  bookingPointPolicy: 'PUBLISHED_STOPS_V1',
} as unknown as TripResult;
it('shows the passenger interval, distinct access sources and the saved policy even on a motorcycle', async () => {
  const card = await render(<TripResultCard trip={trip} requestedAt={date} onOpen={jest.fn()} />);
  for (const text of [
    'Honda Wave',
    'Xe máy · Còn 2 chỗ',
    'Theo điểm dừng',
    'Bạn chọn: Điểm D',
    'Đón tại: Bến A',
    '350 m',
    '~5 phút',
    '4,2 km',
    'Đường thẳng 500 m',
  ])
    expect(card.getByText(text)).toBeTruthy();
  await card.rerender(
    <TripResultCard
      trip={{ ...trip, bookingPointPolicy: null, fareEstimate: undefined }}
      requestedAt={date}
      onOpen={jest.fn()}
    />,
  );
  expect(card.getByText('Dọc lộ trình')).toBeTruthy();
  expect(card.queryByText('30 km')).toBeNull();
});
