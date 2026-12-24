import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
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
  stopAddress: 'Nghỉ B',
  plannedArrivalTime: '2026-10-13T01:30:00Z',
  plannedDepartureTime: '2026-10-13T01:45:00Z',
};
const c = {
  ...a,
  id: 'c',
  sequenceOrder: 2,
  stopType: 'DESTINATION',
  stopName: 'Điểm C',
  stopAddress: 'Điểm C',
  plannedArrivalTime: '2026-10-13T02:30:00Z',
};
it('shows the saved stop arrival, departure and wait without adding it to final ETA again', async () => {
  const ui = await render(<TripItinerary stops={[c, b, a]} />);
  expect(ui.getByText('Nghỉ B')).toBeTruthy();
  expect(ui.getByText('08:30')).toBeTruthy();
  expect(ui.getByText('Dừng 15 phút · Rời 08:45')).toBeTruthy();
  expect(ui.getByText('09:30')).toBeTruthy();
});
it('shows one time on immediate departure and marks a Vietnam day change', async () => {
  const ui = await render(
    <TripItinerary
      stops={[
        { ...a, stopAddress: 'Điểm A, Hồ Chí Minh', plannedDepartureTime: '2026-10-12T16:59:00Z' },
        { ...b, stopAddress: 'Nghỉ B, Hồ Chí Minh', plannedDepartureTime: b.plannedArrivalTime },
        { ...c, stopAddress: 'Điểm C, Hồ Chí Minh' },
      ]}
    />,
  );
  expect(ui.getAllByText('08:30')).toHaveLength(1);
  expect(ui.queryByText(/Dừng 0 phút/)).toBeNull();
  expect(ui.getAllByText('Hồ Chí Minh')).toHaveLength(2);
  expect(ui.getAllByText('13 Th10 2026')).toHaveLength(1);
});
it('keeps full endpoint addresses without a name and preserves stop street numbers', async () => {
  const ui = await render(
    <TripItinerary
      stops={[
        { ...a, stopName: '', stopAddress: '47/60 Trường Lưu, Long Trường, Hồ Chí Minh' },
        {
          ...b,
          stopName: 'Cầu Võ Khế - 1732-1734 Nguyễn Duy Trinh',
          stopAddress: 'Long Phước, Hồ Chí Minh',
        },
        { ...c, stopName: 'Nhà Văn hóa Sinh viên TP.HCM', stopAddress: 'Đông Hòa, Hồ Chí Minh' },
      ]}
    />,
  );
  expect(ui.getByText('47/60 Trường Lưu')).toBeTruthy();
  expect(ui.getByText('Long Trường, Hồ Chí Minh')).toBeTruthy();
  expect(ui.getByText('Cầu Võ Khế')).toBeTruthy();
  expect(ui.getByText('1732-1734 Nguyễn Duy Trinh, Long Phước')).toBeTruthy();
  expect(ui.getByText('Đông Hòa, Hồ Chí Minh')).toBeTruthy();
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
  expect(ui.getByText('· 1 điểm dừng')).toBeTruthy();
  expect(ui.getByText('Tổng dự kiến · 2 ghế')).toBeTruthy();
  expect(ui.queryByText('Điểm đón đã chọn: Điểm A')).toBeNull();
  expect(ui.queryByText('Điểm trả đã chọn: Điểm C')).toBeNull();
  expect(ui.getByText('Đến điểm đón')).toBeTruthy();
  expect(ui.queryByText('1.000 đ/km')).toBeNull();
  expect(ui.queryByText('2.500 đ')).toBeNull();
  expect(ui.getByText('12.500 đ')).toBeTruthy();
});

it.each([0, 1, 2, 3, 5])(
  'limits history to two of %i stops without hiding endpoints',
  async (n) => {
    const stops = Array.from({ length: n }, (_, i) => ({
      ...b,
      id: String(i),
      sequenceOrder: i + 1,
      stopName: 'Mốc ' + (i + 1),
      stopAddress: '',
    }));
    const ui = await render(
      <TripItinerary history={{}} stops={[a, ...stops, { ...c, sequenceOrder: n + 1 }]} />,
    );
    expect(ui.getByText('Điểm C')).toBeTruthy();
    expect(ui.queryAllByText(/^Mốc /)).toHaveLength(Math.min(n, 2));
    if (n <= 2) return expect(ui.queryByText(/Xem thêm/)).toBeNull();
    await fireEvent.press(ui.getByText('Xem thêm ' + (n - 2) + ' điểm dừng'));
    expect(ui.queryAllByText(/^Mốc /)).toHaveLength(n);
    await fireEvent.press(ui.getByText('Thu gọn'));
    expect(ui.queryAllByText(/^Mốc /)).toHaveLength(2);
  },
);
