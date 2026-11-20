import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import PublishScreen from '../../app/(tabs)/publish';
import { useEmergencyContactsStore } from '@/stores/use-emergency-contacts-store';

const mockRefetch = jest.fn();
const mockReplace = jest.fn();
let mockDeadline: string | null;
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
  useIsFocused: () => true,
  useFocusEffect: (callback: () => () => void) =>
    jest.requireActual('react').useEffect(callback, [callback]),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
}));
jest.mock('@apollo/client/react', () => ({
  useQuery: () => ({ data: { me: { isDriverApproved: true } }, loading: false }),
}));
jest.mock('@/hooks/use-driver-kyc', () => ({
  useDriverKyc: () => ({
    profile: { suspendedUntil: mockDeadline },
    summary: {},
    vehicles: [],
    loadingVehicles: false,
    refetch: mockRefetch,
    refreshing: false,
  }),
}));
jest.mock('@/hooks/use-publish-trip', () => ({
  usePublishTrip: () => ({ currentStep: 1, approvedVehicles: [{}] }),
}));
jest.mock('@/components/trip-detail/trip-change-confirmation', () => ({
  TripChangeConfirmation: () => null,
}));
jest.mock('@/components/publish/vehicle-step', () => ({
  VehicleStep: () => (
    <>
      {jest
        .requireActual('react')
        .createElement(jest.requireActual('react-native').Text, {}, 'Chọn xe để đăng chuyến')}
    </>
  ),
  VehicleStepFooter: () => null,
}));
jest.mock('@/components/publish/publish-location-step', () => ({
  PublishLocationStep: () => null,
}));
jest.mock('@/components/publish/publish-route-preview', () => ({
  PublishRoutePreview: () => null,
}));
jest.mock('@/components/publish/publish-schedule-step', () => ({
  PublishScheduleStep: () => null,
}));

beforeEach(() => {
  mockDeadline = new Date(Date.now() + 86400000).toISOString();
  mockRefetch.mockReset().mockResolvedValue(undefined);
  mockReplace.mockClear();
});

it('shows the suspension modal over a blocked publishing page', async () => {
  mockDeadline = '2099-10-27T13:32:42Z';
  const ui = await render(<PublishScreen />);
  await waitFor(() => expect(ui.getByText('Tạm khóa quyền đăng chuyến')).toBeTruthy());
  expect(ui.getByRole('alert').props.children).toContain('20:32 ngày 27 Th10 2099');
  expect(ui.getByText('Chọn xe để đăng chuyến', { includeHiddenElements: true })).toBeTruthy();
  expect(
    ui.getByTestId('publish-suspended-background', { includeHiddenElements: true }).props
      .pointerEvents,
  ).toBe('none');
  expect(ui.queryByText('Chọn xe để đăng chuyến')).toBeNull();
});

it('does not show the wizard when eligibility cannot be loaded', async () => {
  mockRefetch.mockRejectedValue(new Error('network'));
  const ui = await render(<PublishScreen />);
  await waitFor(() => expect(ui.getByText('Chưa thể kiểm tra quyền đăng chuyến')).toBeTruthy());
  expect(ui.queryByText('Chọn xe để đăng chuyến')).toBeNull();
  expect(ui.getByLabelText('Kiểm tra lại quyền đăng chuyến')).toBeDisabled();
  const calls = mockRefetch.mock.calls.length;
  await fireEvent.press(ui.getByLabelText('Kiểm tra lại quyền đăng chuyến'));
  expect(mockRefetch).toHaveBeenCalledTimes(calls);
});

it('acknowledges to Home without requesting eligibility again', async () => {
  const ui = await render(<PublishScreen />);
  await waitFor(() => expect(ui.getByText('Tạm khóa quyền đăng chuyến')).toBeTruthy());
  const calls = mockRefetch.mock.calls.length;
  expect(ui.queryByText('Kiểm tra lại')).toBeNull();
  await fireEvent.press(ui.getByText('Đã hiểu'));
  expect(mockReplace).toHaveBeenCalledWith('/(tabs)/');
  expect(mockRefetch).toHaveBeenCalledTimes(calls);
});

it('uses the same Home exit for Android back', async () => {
  const ui = await render(<PublishScreen />);
  await waitFor(() => expect(ui.getByText('Tạm khóa quyền đăng chuyến')).toBeTruthy());
  await fireEvent(ui.getByTestId('publish-suspension-modal'), 'requestClose');
  expect(mockReplace).toHaveBeenCalledWith('/(tabs)/');
  expect(mockRefetch).toHaveBeenCalledTimes(1);
});

it('opens publishing even without emergency contacts while SOS backend is pending', async () => {
  mockDeadline = null;
  useEmergencyContactsStore.setState({ contacts: [] });
  const withoutContact = await render(<PublishScreen />);
  await waitFor(() => expect(withoutContact.getByText('Chọn xe để đăng chuyến')).toBeTruthy());

  useEmergencyContactsStore.setState({
    contacts: [{ id: 'c1', name: 'A', relationship: 'Bạn', phone: '0901234567' }],
  });
  const withContact = await render(<PublishScreen />);
  await waitFor(() => expect(withContact.getByText('Chọn xe để đăng chuyến')).toBeTruthy());
});
