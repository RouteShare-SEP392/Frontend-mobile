import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { HistoryRouteMap } from '@/components/booking/history-route-map';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
import type { GoongMapProps } from '@/components/map/goong-map.types';
const mockMap = jest.fn((_props: GoongMapProps) => null);
jest.mock('@/components/map/goong-interactive-map', () => ({
  GoongInteractiveMap: (props: GoongMapProps) => mockMap(props),
}));
const booking = {
  pickupLatitude: 10,
  pickupLongitude: 106,
  dropoffLatitude: 11,
  dropoffLongitude: 107,
  plannedPickupTime: '2026-11-04T01:00:00Z',
  plannedDropoffTime: '2026-11-04T02:00:00Z',
} as BookingApi;
it('links legacy booking pins and keeps a mismatched saved route as context only', async () => {
  mockMap.mockClear();
  const stop = (id: string, hour: string) => ({
    id,
    sequenceOrder: 1,
    latitude: 10.5,
    longitude: 106.5,
    stopType: 'INTERMEDIATE_STOP',
    plannedArrivalTime: `2026-11-04T${hour}:10:00Z`,
    plannedDepartureTime: `2026-11-04T${hour}:20:00Z`,
  });
  const trip = {
    stops: [stop('inside', '01'), stop('outside', '03')],
    routePolyline: '_p~iF~ps|U_ulLnnqC_mqNvxq`@',
    totalDistanceKm: 10,
    totalDurationMinutes: 60,
  } as TripDetail;
  const ui = await render(<HistoryRouteMap booking={booking} trip={trip} />);
  const props = mockMap.mock.calls.at(-1)![0];
  expect(props.locationEnabled).toBe(false);
  expect(props.markers?.map((m) => m.id)).toEqual(['pickup', 'dropoff', 'inside']);
  expect(props.polyline).toEqual([]);
  expect(props.contextPolyline).toEqual([
    { latitude: 38.5, longitude: -120.2 },
    { latitude: 40.7, longitude: -120.95 },
    { latitude: 43.252, longitude: -126.453 },
  ]);
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  try {
    await fireEvent.press(ui.getByRole('button', { name: 'Xem ghim đón' }));
    await fireEvent.press(ui.getByRole('button', { name: 'Xem ghim trả' }));
    expect(open).toHaveBeenNthCalledWith(
      1,
      'https://www.google.com/maps/search/?api=1&query=10%2C106',
    );
    expect(open).toHaveBeenNthCalledWith(
      2,
      'https://www.google.com/maps/search/?api=1&query=11%2C107',
    );
  } finally {
    open.mockRestore();
  }
});
it('does not turn absent coordinates into a pin at zero', async () => {
  mockMap.mockClear();
  const ui = await render(
    <HistoryRouteMap booking={{ ...booking, pickupLatitude: null, dropoffLatitude: null }} />,
  );
  expect(mockMap).not.toHaveBeenCalled();
  expect(ui.getByText('Chưa có tọa độ cho chặng này.')).toBeTruthy();
});
