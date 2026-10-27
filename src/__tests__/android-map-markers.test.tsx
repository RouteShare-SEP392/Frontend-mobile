import React from 'react';
import { render } from '@testing-library/react-native';
import { AndroidRouteMarker } from '../components/map/android-route-marker';
import { colors } from '../theme/colors';
it.each([
  ['origin', 'A', 'Điểm đón'],
  ['destination', 'B', 'Điểm đến'],
] as const)('labels endpoint %s clearly', async (role, letter, title) => {
  const view = await render(<AndroidRouteMarker role={role} title={title} />);
  expect(view.getByText(letter)).toBeTruthy();
  expect(view.queryByText(title)).toBeNull();
  expect(view.getByLabelText(`${letter}: ${title}`)).toBeTruthy();
});
it('renders publishing origin and the separate blue user dot', async () => {
  const view = await render(<AndroidRouteMarker role="origin" title="Xuất phát" />);
  expect(view.queryByText('Xuất phát')).toBeNull();
  expect(view.getByLabelText('A: Xuất phát')).toBeTruthy();
  const dot = await render(<AndroidRouteMarker role="user" />);
  expect(dot.getByLabelText('Vị trí hiện tại của bạn')).toHaveStyle({
    backgroundColor: colors.info,
    borderColor: colors.white,
  });
});

it('shows numbered rest stop pins without address captions', async () => {
  const view = await render(
    <AndroidRouteMarker role="waypoint" label="1" title="Điểm dừng nghỉ 1" />,
  );
  expect(view.getByText('1')).toBeTruthy();
  expect(view.queryByText('Điểm dừng nghỉ 1')).toBeNull();
  expect(view.getByLabelText('1: Điểm dừng nghỉ 1')).toBeTruthy();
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
