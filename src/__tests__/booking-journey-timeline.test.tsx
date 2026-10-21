import React from 'react';
import { render } from '@testing-library/react-native';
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
  expect(view.getByText(/Dự kiến 60 phút trên xe/)).toBeTruthy();
  expect(view.getByText(/Nghỉ 1 · Trong chặng/)).toBeTruthy();
  expect(view.queryByText(/Ngoài chặng/)).toBeNull();
  expect(view.getByText('Thời gian nghỉ trong chặng: 10 phút')).toBeTruthy();
  expect(view.getByText(/Đến .*23:45.*Rời .*23:55/)).toBeTruthy();
  expect(view.getByText(/Trả bạn · .*00:30/)).toBeTruthy();
});
