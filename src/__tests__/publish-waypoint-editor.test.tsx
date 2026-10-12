import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PublishWaypointEditor } from '@/components/publish/publish-waypoint-editor';
jest.mock('react-native-gesture-handler', () => ({
  GestureHandlerRootView: require('react-native').View,
}));
jest.mock('@/hooks/use-publish-location-picker', () => ({
  usePublishLocationPicker: () => ({
    isEditing: false,
    isMapOpen: false,
    addWaypointLocation: jest.fn(),
    editWaypoint: jest.fn(),
  }),
}));
jest.mock('@/components/map/map-picker-modal.shared', () => ({ PickerContent: () => null }));
jest.mock('@/components/search/location-suggestion-list', () => ({
  LocationSuggestionList: () => null,
}));
jest.mock('@/components/publish/stop-departure-picker', () => ({
  StopDeparturePicker: (p: any) =>
    p.visible
      ? require('react').createElement(require('react-native').Text, null, 'Bộ chọn giờ rời')
      : null,
}));
jest.setTimeout(20000);
it('exposes the stop departure picker directly in the waypoint editing step', async () => {
  const wizard = {
    waypoints: [{ id: 'one', location: { label: 'Điểm nghỉ B' } }],
    schedule: {
      stops: [{}, { arrivalIso: '2026-10-20T01:30:00Z', departureIso: '2026-10-20T01:45:00Z' }],
      waypointErrors: [],
    },
    setWaypointDeparture: jest.fn(),
    maxStopWaitMinutes: 30,
    canAddWaypoints: true,
    isRouteCurrent: true,
    settingsReady: true,
    baseline: { baseline: null, isConfirmed: true, busy: false },
    removeWaypoint: jest.fn(),
    moveWaypoint: jest.fn(),
  };
  const screen = await render(<PublishWaypointEditor wizard={wizard as never} />);
  expect(screen.getByText(/Đến dự kiến/)).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Chọn giờ rời điểm dừng 1'));
  expect(screen.getByText('Bộ chọn giờ rời')).toBeTruthy();
});
