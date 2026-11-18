import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import { AndroidRouteMarker } from '@/components/map/android-route-marker';
import { colors } from '@/theme/colors';

it('renders the ring variant as a hollow dot with a dark outline', async () => {
  const view = await render(
    <AndroidRouteMarker role="waypoint" variant="ring" title="Đón khách · 1 lượt" />,
  );
  const style = StyleSheet.flatten(view.getByLabelText('Đón khách · 1 lượt').props.style);
  expect(style).toMatchObject({
    backgroundColor: colors.surface,
    borderColor: colors.text,
    borderRadius: 8,
  });
  expect(style.borderWidth).toBeGreaterThan(0);
});
