import { routeMarkerPresentation } from '@/lib/route-marker-presentation';
import React from 'react';
import { render } from '@testing-library/react-native';
import { AndroidRouteMarker } from '../components/map/android-route-marker';
import { colors } from '../theme/colors';
import { VehicleType } from '@/types';
it.each([
  ['origin', 'A', 'Điểm đón'],
  ['destination', 'B', 'Điểm đến'],
] as const)('labels endpoint %s clearly', async (role, letter, title) => {
  const view = await render(<AndroidRouteMarker role={role} title={title} />);
  expect(view.queryByText(letter)).toBeNull();
  expect(view.queryByText(title)).toBeNull();
  expect(view.getByLabelText(title)).toBeTruthy();
});
it('renders publishing origin and the separate blue user dot', async () => {
  const view = await render(<AndroidRouteMarker role="origin" title="Xuất phát" />);
  expect(view.queryByText('Xuất phát')).toBeNull();
  expect(view.getByLabelText('Xuất phát')).toBeTruthy();
  const dot = await render(<AndroidRouteMarker role="user" />);
  expect(dot.getByLabelText('Vị trí hiện tại của bạn')).toHaveStyle({
    backgroundColor: colors.info,
    borderColor: colors.white,
  });
});

it('shows numbered rest stop pins without address captions', async () => {
  const view = await render(<AndroidRouteMarker role="waypoint" label="1" title="Điểm dừng 1" />);
  expect(view.getByText('1')).toBeTruthy();
  expect(view.queryByText('Điểm dừng 1')).toBeNull();
  expect(view.getByLabelText('Điểm dừng 1')).toBeTruthy();
});

it('renders semantic vehicle and user identities without endpoint letters', async () => {
  const car = await render(
    <AndroidRouteMarker role="waypoint" variant="vehicle" bearing={90} mapBearing={45} />,
  );
  expect(car.getByLabelText('Vị trí xe cập nhật gần nhất')).toBeTruthy();
  expect(car.queryByText('A')).toBeNull();
  await car.unmount();
  const user = await render(<AndroidRouteMarker role="waypoint" variant="user" />);
  expect(user.getByLabelText('Vị trí hiện tại của bạn')).toBeTruthy();
  await user.unmount();
});

it.each(['vehicle', 'navigation'] as const)(
  'uses the motorbike icon and map-relative heading for %s markers',
  async (variant) => {
    const marker = { role: 'waypoint', variant, bearing: 90, mapBearing: 45 } as const;
    const view = await render(
      <AndroidRouteMarker {...marker} vehicleType={VehicleType.MOTORBIKE} />,
    );
    expect(view.getByTestId('live-motorbike-marker')).toHaveStyle({
      transform: [{ rotate: '45deg' }],
    });
    for (const vehicleType of [VehicleType.CAR_4_SEATS, VehicleType.CAR_7_SEATS, null]) {
      await view.rerender(<AndroidRouteMarker {...marker} vehicleType={vehicleType} />);
      expect(view.queryByTestId('live-motorbike-marker')).toBeNull();
    }
  },
);

it('anchors shared circles at their centers and pickup/dropoff pins at their tips', () => {
  expect(routeMarkerPresentation({ role: 'origin', color: colors.primary })).toMatchObject({
    kind: 'origin',
    anchor: 'center',
  });
  expect(routeMarkerPresentation({ role: 'destination', color: colors.danger })).toMatchObject({
    kind: 'destination',
    anchor: 'bottom',
  });
  expect(
    routeMarkerPresentation({ role: 'waypoint', variant: 'pin', color: colors.primary }),
  ).toMatchObject({ kind: 'pickup', anchor: 'bottom' });
  expect(
    routeMarkerPresentation({
      role: 'waypoint',
      variant: 'pin',
      color: colors.warning,
      label: '2',
    }),
  ).toMatchObject({ kind: 'rest-pin', index: 2, anchor: 'bottom' });
  expect(routeMarkerPresentation({ variant: 'navigation', color: colors.info }).anchor).toBe(
    'center',
  );
  expect(
    routeMarkerPresentation({ role: 'waypoint', variant: 'driver-dropoff', color: colors.danger })
      .anchor,
  ).toBe('bottom');
  expect(
    routeMarkerPresentation({
      role: 'destination',
      variant: 'itinerary',
      color: colors.danger,
    }).anchor,
  ).toBe('bottom');
});

it('renders the same ridden motorbike parts on Android and web', () => {
  const { motorbikeMarkerParts, motorbikeMarkerSvg } = jest.requireActual(
    '@/components/map/motorbike-marker-shape',
  ) as typeof import('@/components/map/motorbike-marker-shape');
  const { MOTORBIKE_MARKER_PALETTE } = jest.requireActual(
    '@/components/map/top-down-motorbike',
  ) as typeof import('@/components/map/top-down-motorbike');
  const parts = motorbikeMarkerParts(MOTORBIKE_MARKER_PALETTE);
  const svg = motorbikeMarkerSvg(MOTORBIKE_MARKER_PALETTE, 44);
  expect(svg).toMatch(/^<svg width="44" height="44" viewBox="0 0 28 44">/);
  expect(svg.match(/<(rect|ellipse|circle|path) /g)).toHaveLength(parts.length);
  expect(svg).toContain(`fill="${MOTORBIKE_MARKER_PALETTE.helmet}"`);
  expect(svg).toContain('stroke-linecap="round"');
});
it('keeps stops amber and reveals the sequence on selection', async () => {
  const marker = (
    <AndroidRouteMarker
      role="waypoint"
      variant="rest-dot"
      label="2"
      title="Chợ Gò Công"
      mapZoom={14}
    />
  );
  const view = await render(marker);
  expect(view.getByLabelText('Chợ Gò Công')).toHaveStyle({ backgroundColor: colors.warning });
  expect(view.queryByText('2')).toBeNull();
  await view.rerender(React.cloneElement(marker, { selected: true }));
  expect(view.getByText('2')).toBeTruthy();
});
