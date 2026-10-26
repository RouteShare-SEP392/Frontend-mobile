import React from 'react';
import { Linking } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { ActiveTripSheet } from '@/components/active-trip/active-trip-sheet';
import { ActiveTripNextStop } from '@/components/active-trip/active-trip-next-stop';
import type { ActiveTripView } from '@/types/active-trip';
jest.mock('@gorhom/bottom-sheet', () => ({
  BottomSheetScrollView: jest.requireActual('react-native').ScrollView,
}));
jest.mock('@/components/active-trip/driver-journey-actions', () => ({
  DriverJourneyActions: () => null,
}));
jest.mock('@/components/active-trip/passenger-boarding-code', () => ({
  PassengerBoardingCode: () => null,
}));
jest.mock('@/components/booking/driver-request-section', () => ({
  DriverRequestSection: () => null,
}));
const view = {
  tripId: 'trip',
  role: 'DRIVER',
  pendingCount: 0,
  positionQuality: 'UNAVAILABLE',
  gpsMaxAgeSeconds: 30,
  milestones: [
    {
      id: 'pick',
      type: 'PICKUP',
      label: 'FPT',
      passengerName: 'Nguyen An',
      passengerPhone: '090 123 4567',
      seats: 1,
      routeMeters: 0,
      latitude: 10,
      longitude: 106,
    },
  ],
} as ActiveTripView;

it('keeps request arrival visible without expanding and expands only after a tap', async () => {
  const expand = jest.fn();
  const ui = await render(
    <ActiveTripSheet
      view={view}
      now={0}
      onRefresh={jest.fn()}
      onComplete={jest.fn()}
      onOpenRequests={expand}
    />,
  );
  expect(ui.queryByText('Yêu cầu chờ duyệt')).toBeNull();
  await ui.rerender(
    <ActiveTripSheet
      view={{ ...view, pendingCount: 2 }}
      now={0}
      onRefresh={jest.fn()}
      onComplete={jest.fn()}
      onOpenRequests={expand}
    />,
  );
  expect(expand).not.toHaveBeenCalled();
  await fireEvent.press(ui.getByLabelText('Yêu cầu chờ duyệt: 2. Xem yêu cầu'));
  expect(expand).toHaveBeenCalledTimes(1);
  expect(ui.getAllByText('FPT')).toHaveLength(1);
});

it('uses initials without an avatar, opens a validated phone and hides calling for invalid/missing values', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const ui = await render(<ActiveTripNextStop view={view} fresh={false} />);
  expect(ui.getByText('NA')).toBeTruthy();
  await fireEvent.press(ui.getByLabelText('Gọi khách Nguyen An'));
  expect(open).toHaveBeenCalledWith('tel:0901234567');
  for (const phone of ['javascript:alert(1)', null]) {
    await ui.rerender(
      <ActiveTripNextStop
        view={{ ...view, milestones: [{ ...view.milestones[0], passengerPhone: phone }] }}
        fresh={false}
      />,
    );
    expect(ui.queryByLabelText('Gọi khách Nguyen An')).toBeNull();
  }
  open.mockRestore();
});
