import React from 'react';
import { Linking } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { BookingJourneyTimeline } from '@/components/booking/booking-journey-timeline';
import type { BookingPreviewApi } from '@/types/booking-api';
import type { TripDetailStop } from '@/types/trip-detail';

it('shows saved rest arrival and departure without adding wait time to the saved dropoff again', async () => {
  const preview = {
    pickupLabel: 'Đón',
    dropoffLabel: 'Trả',
    plannedPickupTime: '2030-01-01T23:30:00+07:00',
    plannedDropoffTime: '2030-01-02T00:30:00+07:00',
  } as BookingPreviewApi;
  const stop = (id: string, arrival: string, departure: string): TripDetailStop => ({
    id,
    sequenceOrder: 1,
    stopName: id,
    stopAddress: id,
    stopType: 'INTERMEDIATE_STOP',
    latitude: 10,
    longitude: 106,
    plannedArrivalTime: arrival,
    plannedDepartureTime: departure,
  });
  const view = await render(
    <BookingJourneyTimeline
      preview={preview}
      stops={[
        stop('Trong chặng', '2030-01-01T23:45:00+07:00', '2030-01-01T23:55:00+07:00'),
        stop('Ngoài chặng', '2030-01-02T01:00:00+07:00', '2030-01-02T01:15:00+07:00'),
      ]}
    />,
  );
  expect(view.getByText('Đi cùng tài xế')).toBeTruthy();
  expect(view.getByText('23:45–23:55 · Trong chặng')).toBeTruthy();
  expect(view.queryByRole('button', { name: '1 điểm nghỉ' })).toBeNull();
  expect(view.queryByText(/Ngoài chặng/)).toBeNull();
  expect(view.getByText('Xuống xe · 00:30')).toBeTruthy();
  expect(view.getByText('02 Th1 2030')).toBeTruthy();
  expect(view.queryByText(/Giờ đón trên là giờ hẹn/)).toBeNull();
  const info = view.getByRole('button', { name: 'Chú thích lịch trình' });
  await fireEvent.press(info);
  expect(view.getByText(/Giờ đón trên là giờ hẹn/)).toBeTruthy();
  expect(view.getByText(/Dự kiến 60 phút, gồm thời gian nghỉ/)).toBeTruthy();
  await fireEvent.press(info);
  expect(view.queryByText(/Giờ đón trên là giờ hẹn/)).toBeNull();
});

it('shows only the server route distance even when both endpoints are offset', async () => {
  const preview = {
    pickupLabel: 'Địa chỉ A',
    dropoffLabel: 'Địa chỉ B',
    plannedPickupTime: '2026-11-25T18:00:00Z',
    plannedDropoffTime: '2026-11-25T18:11:00Z',
    segmentDistanceMeters: 3450,
    pickupWalk: { meters: 650, seconds: 481 },
    dropoffWalk: { meters: 770, seconds: 600 },
    requestedPickupLatitude: 10,
    requestedPickupLongitude: 106,
    pickupLatitude: 10.0045,
    pickupLongitude: 106,
    requestedDropoffLatitude: 11,
    requestedDropoffLongitude: 107,
    dropoffLatitude: 11.005,
    dropoffLongitude: 107,
  } as BookingPreviewApi;
  const view = await render(
    <BookingJourneyTimeline preview={preview} stops={[]} vehicleType="MOTORBIKE" />,
  );
  expect(view.getByTestId('booking-journey-motorbike')).toBeTruthy();
  expect(view.getByText('Đi cùng tài xế · 3,5 km')).toBeTruthy();
  expect(view.getByText('Lên xe · 01:00')).toBeTruthy();
  expect(view.getByText('26 Th11 2026')).toBeTruthy();
  expect(view.getByText('Địa chỉ A')).toBeTruthy();
  expect(view.getByText('Địa chỉ B')).toBeTruthy();
  expect(view.getByText('650 m · đi bộ ~9 phút')).toBeTruthy();
  expect(view.getByText('770 m · đi bộ ~10 phút')).toBeTruthy();
  expect(view.queryByText(/theo đường thẳng/)).toBeNull();
});

it('shows one compact rest stop directly inside the ride interval', async () => {
  const preview = {
    pickupLabel: 'FPT, Bình Thạnh',
    dropoffLabel: 'Takashimaya',
    plannedPickupTime: '2030-01-01T07:25:00+07:00',
    plannedDropoffTime: '2030-01-01T07:47:00+07:00',
  } as BookingPreviewApi;
  const view = await render(
    <BookingJourneyTimeline
      preview={preview}
      stops={[
        {
          id: 'r1',
          sequenceOrder: 1,
          stopName: '',
          stopAddress: 'Chợ Bà Chiểu, Bình Thạnh, Hồ Chí Minh',
          stopType: 'INTERMEDIATE_STOP',
          latitude: 10,
          longitude: 106,
          plannedArrivalTime: '2030-01-01T07:43:00+07:00',
          plannedDepartureTime: '2030-01-01T07:43:00+07:00',
        },
      ]}
    />,
  );
  expect(view.getByText('07:43 · Chợ Bà Chiểu')).toBeTruthy();
  expect(view.queryByRole('button', { name: '1 điểm nghỉ' })).toBeNull();
});
it('collapses two rest points until the passenger opens them', async () => {
  const preview = {
    pickupLabel: 'A',
    dropoffLabel: 'B',
    plannedPickupTime: '2030-01-01T06:00:00+07:00',
    plannedDropoffTime: '2030-01-01T07:00:00+07:00',
  } as BookingPreviewApi;
  const stops = ['06:15', '06:30'].map((time, index): TripDetailStop => ({
    id: String(index),
    sequenceOrder: index + 1,
    stopType: 'INTERMEDIATE_STOP',
    stopName: `Điểm nghỉ ${index + 1}`,
    stopAddress: '',
    latitude: 10,
    longitude: 106,
    plannedArrivalTime: `2030-01-01T${time}:00+07:00`,
    plannedDepartureTime: `2030-01-01T${time}:00+07:00`,
  }));
  const view = await render(<BookingJourneyTimeline preview={preview} stops={stops} />);
  expect(view.queryByText('06:15 · Điểm nghỉ 1')).toBeNull();
  await fireEvent.press(view.getByRole('button', { name: '2 điểm nghỉ' }));
  expect(view.getByText('06:15 · Điểm nghỉ 1')).toBeTruthy();
  expect(view.getByText('06:30 · Điểm nghỉ 2')).toBeTruthy();
});

it('separates the requested address from the on-route meeting point', async () => {
  const preview = {
    pickupLabel: 'Học viện Hàng không Vietjet',
    dropoffLabel: 'Ga Metro Thủ Đức',
    pickupMeetingLabel: 'Đường số 1, Hồ Chí Minh',
    requestedPickupLatitude: 10.01,
    requestedPickupLongitude: 106,
    pickupLatitude: 10,
    pickupLongitude: 106,
    requestedDropoffLatitude: 10.02,
    requestedDropoffLongitude: 106.02,
    dropoffLatitude: 10.02,
    dropoffLongitude: 106.01,
    plannedPickupTime: '2030-01-01T23:30:00+07:00',
    plannedDropoffTime: '2030-01-02T00:30:00+07:00',
  } as BookingPreviewApi;
  const view = await render(<BookingJourneyTimeline preview={preview} stops={[]} />);
  expect(view.getByText('Lên xe · 23:30')).toBeTruthy();
  expect(view.getByText('Đường số 1')).toBeTruthy();
  expect(view.getByText('Xuống xe · 00:30')).toBeTruthy();
  expect(view.getByText('Xem ghim')).toBeTruthy();
  expect(view.getAllByText(/theo đường thẳng/)).toHaveLength(2);
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  try {
    await fireEvent.press(view.getByRole('button', { name: /Chỉ đường tới điểm đón/ }));
    await fireEvent.press(view.getByRole('button', { name: /Chỉ đường từ điểm trả đến đích/ }));
    expect(open).toHaveBeenNthCalledWith(
      1,
      'https://www.google.com/maps/dir/?api=1&origin=10.01%2C106&destination=10%2C106&travelmode=walking',
    );
    expect(open).toHaveBeenNthCalledWith(
      2,
      'https://www.google.com/maps/dir/?api=1&origin=10.02%2C106.01&destination=10.02%2C106.02&travelmode=walking',
    );
    await fireEvent.press(view.getByRole('button', { name: 'Xem ghim đón' }));
    await fireEvent.press(view.getByRole('button', { name: 'Xem ghim trả' }));
    expect(open).toHaveBeenNthCalledWith(
      3,
      'https://www.google.com/maps/search/?api=1&query=10%2C106',
    );
    expect(open).toHaveBeenNthCalledWith(
      4,
      'https://www.google.com/maps/search/?api=1&query=10.02%2C106.01',
    );
  } finally {
    open.mockRestore();
  }
});
