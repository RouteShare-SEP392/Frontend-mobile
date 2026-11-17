import React from 'react';
import { View as MockView } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { ActiveTripMap } from '@/components/active-trip/active-trip-map';
import type { GoongMapProps } from '@/components/map/goong-map.types';
import type { ActiveTripView } from '@/types/active-trip';
let mockProps: GoongMapProps;
jest.mock('@/components/map/goong-interactive-map', () => ({
  GoongInteractiveMap: (props: GoongMapProps) => {
    mockProps = props;
    return (
      <MockView testID="native-map" onTouchStart={() => props.onFollowingUserChange?.(false)} />
    );
  },
}));
const now = Date.parse('2026-10-25T03:00:00Z');
const position = {
  latitude: 10,
  longitude: 106.02,
  sampledAt: new Date(now).toISOString(),
  accuracyMeters: 10,
};
const view = {
  tripId: 'trip',
  viewerId: 'passenger',
  role: 'PASSENGER',
  gpsMaxAgeSeconds: 30,
  position,
  milestones: [
    { id: 'pickup', type: 'PICKUP', label: 'Đón', latitude: 10, longitude: 106, routeMeters: 0 },
  ],
} as ActiveTripView;
it('frames car and pickup, respects manual pan on GPS refresh and recenters explicitly', async () => {
  const ui = await render(
    <ActiveTripMap view={view} localPosition={null} now={now} padding={{ bottom: 100 }} />,
  );
  expect(mockProps.cameraRequest?.bounds).toBeDefined();
  await fireEvent(ui.getByTestId('native-map'), 'touchStart');
  await ui.rerender(
    <ActiveTripMap
      view={{ ...view, position: { ...position, longitude: 106.01 } }}
      localPosition={null}
      now={now + 5000}
      padding={{ bottom: 100 }}
    />,
  );
  expect(mockProps.cameraRequest).toBeUndefined();
  await fireEvent.press(ui.getByLabelText('Theo xe'));
  expect(mockProps.cameraRequest?.bounds).toBeDefined();
  await ui.unmount();
});

it('keeps last reliable route on off-route updates and switches boarded markers by server state', async () => {
  const initial = {
    ...view,
    routePolyline: '_p~iF~ps|U_ulLnnqC_mqNvxq`@',
    fullRoutePolyline: '_p~iF~ps|U_ulLnnqC_mqNvxq`@',
    positionQuality: 'USABLE',
  };
  const ui = await render(
    <ActiveTripMap view={initial} localPosition={position} now={now} padding={{}} />,
  );
  const saved = mockProps.polyline;
  expect(saved).toHaveLength(3);
  expect(mockProps.contextPolyline).toHaveLength(3);
  expect(mockProps.routeColor).toBe('#2563eb');
  await ui.rerender(
    <ActiveTripMap
      view={{
        ...initial,
        routePolyline: '',
        positionQuality: 'OFF_ROUTE',
        boardedAt: new Date(now).toISOString(),
      }}
      localPosition={position}
      now={now}
      padding={{}}
    />,
  );
  expect(mockProps.polyline).toEqual(saved);
  // After BOARD the passenger's own GPS dot goes away, but their pickup pin stays on the map.
  expect(mockProps.markers?.some((m) => m.variant === 'user')).toBe(false);
  expect(mockProps.markers?.some((m) => m.id === 'pickup')).toBe(true);
  expect(mockProps.cameraRequest?.bounds).toBeUndefined();
  await ui.unmount();
});
it('keeps the vehicle heading stationary and clears progress for a different trip', async () => {
  const initial = {
    ...view,
    role: 'DRIVER' as const,
    routePolyline: '_p~iF~ps|U_ulLnnqC_mqNvxq`@',
    positionQuality: 'USABLE',
  };
  const local = { ...position, bearing: 90 };
  const ui = await render(
    <ActiveTripMap view={initial} localPosition={local} now={now} padding={{}} />,
  );
  expect(mockProps.markers?.find((m) => m.variant === 'navigation')?.bearing).toBe(90);
  await ui.rerender(
    <ActiveTripMap
      view={initial}
      localPosition={{ ...local, bearing: 180 }}
      now={now}
      padding={{}}
    />,
  );
  expect(mockProps.markers?.find((m) => m.variant === 'navigation')?.bearing).toBe(90);
  await ui.rerender(
    <ActiveTripMap
      view={{ ...initial, tripId: 'other', routePolyline: '' }}
      localPosition={null}
      now={now}
      padding={{}}
    />,
  );
  expect(mockProps.polyline).toEqual([]);
  await ui.unmount();
});
