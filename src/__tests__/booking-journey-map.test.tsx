import { OptionRouteMap } from '@/components/results/option-route-map';
import type { TripResult } from '@/types/trip-result';
import React from 'react';
import { render, act, fireEvent } from '@testing-library/react-native';
import { BookingJourneyMap } from '@/components/booking/booking-journey-map';
import { colors } from '@/theme/colors';
import type { GoongMapProps } from '@/components/map/goong-map.types';
import type { BookingPreviewApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
jest.mock('@apollo/client/react', () => ({
  useQuery: () => ({ data: { tripDetail: { ...mockDetail } } }),
}));
let mockDetail: Partial<TripDetail> = {};

let mockMapProps: GoongMapProps;
jest.mock('@/components/map/goong-interactive-map', () => ({
  GoongInteractiveMap: (props: GoongMapProps) => {
    mockMapProps = props;
    return null;
  },
}));
const preview = {
  pickupLatitude: 10,
  pickupLongitude: 106,
  dropoffLatitude: 11,
  dropoffLongitude: 107,
  requestedPickupLatitude: 10,
  requestedPickupLongitude: 106,
  requestedDropoffLatitude: 11,
  requestedDropoffLongitude: 107,
  pickupLabel: 'Đón',
  dropoffLabel: 'Trả',
  plannedPickupTime: '2030-01-01T01:00:00Z',
  plannedDropoffTime: '2030-01-01T02:00:00Z',
  segmentPolyline: '_c`|@_c~eS_t`B_t`B_t`B_t`B',
} as BookingPreviewApi;
const trip = {
  routePolyline: '_y|u@_yz_S_ibE_ibE_t`B_t`B_t`B_t`B_ibE_ibE',
  totalDistanceKm: 10,
  totalDurationMinutes: 60,
  stops: [
    {
      id: 'before',
      sequenceOrder: 0,
      stopType: 'ORIGIN',
      latitude: 9,
      longitude: 105,
      stopName: 'Xuất phát',
    },
    {
      id: 'rest',
      sequenceOrder: 1,
      stopType: 'INTERMEDIATE_STOP',
      latitude: 10.5,
      longitude: 106.5,
      stopName: 'Nghỉ',
      plannedArrivalTime: '2030-01-01T01:10:00Z',
      plannedDepartureTime: '2030-01-01T01:20:00Z',
    },
    {
      id: 'after',
      sequenceOrder: 2,
      stopType: 'DESTINATION',
      latitude: 12,
      longitude: 108,
      stopName: 'Kết thúc',
    },
  ],
} as TripDetail;

it('shows both saved routes together with plain passenger pins, rest stops and no driver endpoints or legend', async () => {
  const view = await render(<BookingJourneyMap trip={trip} preview={preview} />);
  expect(mockMapProps.contextPolyline).toHaveLength(5);
  expect(mockMapProps.contextPolyline![0]).toEqual({ latitude: 9, longitude: 105 });
  expect(mockMapProps.contextPolyline![4]).toEqual({ latitude: 12, longitude: 108 });
  expect(mockMapProps.markers?.map((marker) => marker.id)).toEqual(['pickup', 'rest', 'dropoff']);
  expect(mockMapProps.markers?.map((marker) => marker.variant)).toEqual(['pin', 'rest-dot', 'pin']);
  expect(view.queryByText('Xem toàn tuyến')).toBeNull();
  expect(view.queryByText(/Xanh: chặng/)).toBeNull();
  expect(mockMapProps.fitPoints!.length).toBeGreaterThan(mockMapProps.polyline!.length);
  const segment = mockMapProps.polyline;
  await fireEvent.press(view.getByLabelText('Tập trung chặng của bạn'));
  expect(mockMapProps.polyline).toBe(segment);
  expect(mockMapProps.fitPoints).toEqual(expect.arrayContaining(segment!));
  await act(async () => {
    mockMapProps.onMarkerPress?.(mockMapProps.markers![1]);
  });
  expect(view.getByText('Điểm dừng: Nghỉ')).toBeTruthy();
  expect(view.getByText(/Đến .*08:10.*Rời .*08:20/)).toBeTruthy();
});

it('keeps requested addresses separate from both confirmed route endpoints', async () => {
  const view = await render(
    <BookingJourneyMap
      trip={trip}
      preview={{
        ...preview,
        requestedPickupLatitude: 9.991,
        requestedDropoffLatitude: 11.013,
      }}
    />,
  );
  expect(mockMapProps.markers).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ id: 'pickup', latitude: 10, variant: 'pin' }),
      expect.objectContaining({ id: 'dropoff', latitude: 11, variant: 'pin' }),
      expect.objectContaining({
        id: 'requested-pickup',
        latitude: 9.991,
        variant: 'requested-dot',
      }),
      expect.objectContaining({
        id: 'requested-dropoff',
        latitude: 11.013,
        variant: 'requested-dot',
      }),
    ]),
  );
  expect(view.queryByText('Đoạn đường bạn phải tự di chuyển')).toBeNull();
  expect(mockMapProps.accessLines).toEqual([]);
  await fireEvent.press(view.getByLabelText('Tập trung chặng của bạn'));
  expect(mockMapProps.fitPoints).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ id: 'requested-pickup' }),
      expect.objectContaining({ id: 'requested-dropoff' }),
    ]),
  );
});

it('keeps outside-segment rests visible in route order without adding driver endpoint markers', async () => {
  const outside = {
    ...trip.stops[1],
    id: 'outside',
    sequenceOrder: 3,
    plannedArrivalTime: '2030-01-01T03:00:00Z',
    plannedDepartureTime: '2030-01-01T03:10:00Z',
  };
  await render(
    <BookingJourneyMap trip={{ ...trip, stops: [...trip.stops, outside] }} preview={preview} />,
  );
  const marker = mockMapProps.markers!.find((item) => item.id === 'outside');
  expect(marker).toMatchObject({ variant: 'rest-dot', color: colors.textSecondary });
  expect(mockMapProps.markers!.some((item) => item.id === 'before' || item.id === 'after')).toBe(
    false,
  );
});

it('does not invent a route when saved segment geometry is unavailable', async () => {
  const view = await render(
    <BookingJourneyMap trip={trip} preview={{ ...preview, segmentPolyline: null }} />,
  );
  expect(mockMapProps.polyline).toEqual([]);
  expect(
    view.getByText(
      'Chưa có đường vẽ cho chặng này. Điểm đón/trả và lịch dự kiến vẫn hiển thị bên dưới.',
    ),
  ).toBeTruthy();
});

it('fits both access paths including intermediate bends', async () => {
  const routed = {
    ...preview,
    requestedPickupLatitude: 9.99,
    requestedDropoffLatitude: 11.01,
    pickupWalk: { meters: 1200, seconds: 900, polyline: 'od~{@_c~eSg^gEg^fE' },
    dropoffWalk: { meters: 1300, seconds: 920, polyline: '_mcbA_malSg^gEg^fE' },
  };
  await render(<BookingJourneyMap trip={trip} preview={routed} />);
  expect(mockMapProps.accessLines?.map((line) => line.map((p) => p.latitude))).toEqual([
    [9.99, 9.995, 10],
    [11, 11.005, 11.01],
  ]);
  expect(mockMapProps.fitPoints).toContainEqual({ latitude: 9.995, longitude: 106.001 });
});

it('switches map passages without drawing stale or invented geometry', async () => {
  mockDetail = { ...trip, id: 'a', revision: 2 };
  const option = {
    id: 'a',
    routeRevision: 2,
    routeStops: trip.stops,
    match: preview,
    nearestPickup: { label: 'A' },
  } as unknown as TripResult;
  const props = {
    origin: { latitude: 10, longitude: 106, label: 'A' },
    destination: { latitude: 11, longitude: 107, label: 'B' },
    height: 600,
    fitPadding: { bottom: 130, top: 100 },
    onUserZoom: jest.fn(),
  };
  const ui = await render(<OptionRouteMap option={option} {...props} />);
  expect(mockMapProps.contextPolyline?.length).toBeGreaterThan(1);
  expect(mockMapProps.polyline?.length).toBeGreaterThan(1);
  await ui.rerender(
    <OptionRouteMap
      {...props}
      option={{
        ...option,
        id: 'b',
        match: { ...preview, segmentPolyline: null, pickupLatitude: 10.3 },
      }}
    />,
  );
  expect(mockMapProps.contextPolyline).toEqual([]);
  expect(mockMapProps.polyline).toEqual([]);
  expect(mockMapProps.markers?.[0].latitude).toBe(10.3);
  await ui.rerender(<OptionRouteMap {...props} option={{ ...option, routeRevision: 3 }} />);
  expect(mockMapProps.contextPolyline).toEqual([]);
});
