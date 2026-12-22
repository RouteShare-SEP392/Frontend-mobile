import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PublishWaypointEditor } from '@/components/publish/publish-waypoint-editor';
jest.mock('@gorhom/bottom-sheet', () => ({
  BottomSheetTextInput: jest.requireActual('react-native').TextInput,
}));
jest.mock('react-native-gesture-handler', () => ({
  GestureHandlerRootView: jest.requireActual('react-native').View,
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
jest.setTimeout(20000);
it('edits the departure inline in the waypoint editing step', async () => {
  const wizard = {
    waypoints: [{ id: 'one', location: { label: 'Điểm dừng B' } }],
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
  await fireEvent.press(screen.getByText('Chọn giờ rời'));
  await fireEvent.changeText(screen.getByLabelText('Giờ xuất phát từ điểm dừng 1'), '0845');
  expect(wizard.setWaypointDeparture).toHaveBeenCalledWith('one', '2026-10-20T01:45:00.000Z');
});
