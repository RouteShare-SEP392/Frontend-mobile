import React from 'react';
import { render } from '@testing-library/react-native';
import { TripItinerary } from '@/components/trip-detail/trip-itinerary';
import { TripResultCard } from '@/components/results/trip-result-card';
import { adaptSearchMatches } from '@/lib/trip-search-adapter';
const a = {
  id: 'a',
  sequenceOrder: 0,
  stopType: 'ORIGIN',
  stopName: 'Điểm A',
  stopAddress: 'Điểm A',
  latitude: 10,
  longitude: 106,
  plannedArrivalTime: '2026-10-13T01:00:00Z',
  plannedDepartureTime: '2026-10-13T01:00:00Z',
};
const b = {
  ...a,
  id: 'b',
  sequenceOrder: 1,
  stopType: 'INTERMEDIATE_STOP',
  stopName: 'Nghỉ B',
  plannedArrivalTime: '2026-10-13T01:30:00Z',
  plannedDepartureTime: '2026-10-13T01:45:00Z',
};
const c = {
  ...a,
  id: 'c',
  sequenceOrder: 2,
  stopType: 'DESTINATION',
  stopName: 'Điểm C',
  plannedArrivalTime: '2026-10-13T02:30:00Z',
};
it('shows the saved stop arrival, departure and wait without adding it to final ETA again', async () => {
  const ui = await render(<TripItinerary stops={[c, b, a]} />);
  expect(ui.getByText('Nghỉ B')).toBeTruthy();
  expect(ui.getByText('Đến dự kiến: 08:30, 13 Th10 2026')).toBeTruthy();
  expect(ui.getByText('Rời: 08:45, 13 Th10 2026 · nghỉ 15 phút')).toBeTruthy();
  expect(ui.getByText('Đến dự kiến: 09:30, 13 Th10 2026')).toBeTruthy();
});
it('preserves scheduled rests in search adaptation and shows them before opening detail', async () => {
  const [trip] = adaptSearchMatches([
    {
      isBestMatch: true,
      nearestPickupDistanceKm: 1,
      nearestDropoffDistanceKm: 1,
      nearestPickupLabel: 'Điểm A',
      trip: {
        id: 'trip',
        stops: [c, b, a],
        departureTime: a.plannedDepartureTime,
        availableSeats: 3,
        totalDistanceKm: 10,
        driver: { fullName: 'Tài xế' },
        vehicle: null,
      },
    },
  ] as never);
  expect(trip.scheduledRestStops).toEqual([b]);
  const ui = await render(
    <TripResultCard
      trip={{
        ...trip,
        fareEstimate: {
          payable: '12500.00',
          seats: 2,
          discountPercent: 0,
          pickup: 'Điểm A',
          dropoff: 'Điểm C',
          details: {
            distanceMeters: 10000,
            costPerKm: '1000.00',
            platformFeePercent: '25.00',
            baseAmount: '10000.00',
            platformFee: '2500.00',
            discountAmount: '0.00',
            roundingAdjustment: '0.00',
          },
        },
      }}
      requestedAt={new Date(a.plannedDepartureTime)}
      onOpen={() => {}}
    />,
  );
  expect(ui.getByText('Điểm nghỉ trong chặng · 1 điểm')).toBeTruthy();
  expect(ui.getByText('1. Nghỉ B')).toBeTruthy();
  expect(ui.getByText('Đến 08:30, 13 Th10 2026 · Rời 08:45, 13 Th10 2026')).toBeTruthy();
  expect(ui.getByText('Tổng dự kiến · 2 ghế')).toBeTruthy();
  expect(ui.getByText('Điểm đón đã chọn: Điểm A')).toBeTruthy();
  expect(ui.getByText('Điểm trả đã chọn: Điểm C')).toBeTruthy();
  expect(ui.getByText('10 km')).toBeTruthy();
  expect(ui.getByText('1.000 đ/km')).toBeTruthy();
  expect(ui.getByText('Phí nền tảng (25%)')).toBeTruthy();
  expect(ui.getByText('2.500 đ')).toBeTruthy();
  expect(ui.getByText('12.500 đ')).toBeTruthy();
});
