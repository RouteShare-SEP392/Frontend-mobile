import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { ActiveTripSheet } from '@/components/active-trip/active-trip-sheet';
import type { ActiveTripView } from '@/types/active-trip';

const mockCancel = jest.fn();
const mockReplace = jest.fn();
const mockClearCodes = jest.fn();
const mockQuery = jest.fn();

jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('@apollo/client/react', () => ({
  useQuery: (...args: unknown[]) => mockQuery(...args),
  useMutation: () => [mockCancel, { loading: false }],
}));
jest.mock('@/lib/boarding-code-cache', () => ({
  clearBoardingCodes: (...args: unknown[]) => mockClearCodes(...args),
}));
jest.mock('@gorhom/bottom-sheet', () => ({
  BottomSheetScrollView: jest.requireActual('react-native').ScrollView,
}));
jest.mock('@/features/booking-chat/booking-chat-link', () => ({ BookingChatLink: () => null }));
jest.mock('@/components/active-trip/passenger-boarding-code', () => ({
  PassengerBoardingCode: () => null,
}));

const view: ActiveTripView = {
  role: 'PASSENGER',
  status: 'IN_PROGRESS',
  bookingId: 'booking',
  tripId: 'trip',
  viewerId: 'passenger',
  positionQuality: 'UNAVAILABLE',
  milestones: [],
  pendingCount: 0,
  viewerPollSeconds: 5,
  uploadSeconds: 5,
  stationarySeconds: 15,
  gpsMaxAgeSeconds: 30,
};

const avatarUrl = 'https://example.test/avatar.jpg';
const photoUrl = 'https://example.test/vehicle.jpg';
const onRefresh = jest.fn().mockResolvedValue(undefined);

function sheet(currentView = view) {
  return (
    <ActiveTripSheet view={currentView} now={0} onRefresh={onRefresh} onComplete={jest.fn()} />
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockQuery.mockReturnValue({
    data: {
      booking: { id: 'booking', driverDisplayName: 'Nguyễn An', vehicleLabel: 'Honda Vision' },
      tripDetail: {
        id: 'trip',
        driver: { avatarUrl },
        vehicle: { photoUrl, vehicleType: 'MOTORBIKE' },
      },
    },
  });
});

it('shows the saved trip media and falls back when an image fails to load', async () => {
  const ui = await render(sheet());
  const avatar = ui.getByLabelText('Ảnh đại diện tài xế');
  expect(avatar).toHaveProp('source', { uri: avatarUrl });
  await fireEvent(avatar, 'error');
  expect(ui.getByText('NA')).toBeTruthy();

  const vehicle = ui.getByLabelText('Ảnh xe Honda Vision');
  expect(vehicle).toHaveProp('source', { uri: photoUrl });
  await fireEvent(vehicle, 'error');
  expect(ui.queryByLabelText('Ảnh xe Honda Vision')).toBeNull();
  expect(ui.getByText('Honda Vision')).toBeTruthy();
});

it('shows the dropoff once and keeps its appointment when the live position becomes unavailable', async () => {
  const dropoff = {
    id: 'dropoff',
    type: 'DROPOFF',
    label: 'Nhà Văn hóa Sinh viên TP.HCM, Đông Hòa, Hồ Chí Minh',
    latitude: 10.8,
    longitude: 106.8,
    routeMeters: 7600,
    appointment: '2026-12-07T15:00:00Z',
    eta: '2026-12-07T15:03:00Z',
  };
  const currentView: ActiveTripView = {
    ...view,
    boardedAt: '2026-12-07T14:45:00Z',
    milestones: [dropoff],
    distanceToNextMeters: 7600,
    positionQuality: 'USABLE',
    position: {
      latitude: 10.8,
      longitude: 106.7,
      accuracyMeters: 5,
      sampledAt: new Date(0).toISOString(),
    },
  };
  const ui = await render(sheet(currentView));
  expect(ui.getAllByText(dropoff.label)).toHaveLength(1);
  expect(ui.queryByText('Các điểm sau đó')).toBeNull();
  expect(ui.getByText('22:00')).toBeTruthy();
  expect(ui.getByText('22:03')).toBeTruthy();
  expect(ui.getByText('7,6 km')).toBeTruthy();

  await ui.rerender(sheet({ ...currentView, positionQuality: 'UNAVAILABLE' }));
  expect(ui.getByText('22:00')).toBeTruthy();
  expect(ui.getByText('Đang cập nhật')).toBeTruthy();
  expect(ui.queryByText('22:03')).toBeNull();
  expect(ui.queryByText('7,6 km')).toBeNull();
});

it('cancels only the passenger booking after explicit confirmation', async () => {
  mockCancel.mockResolvedValueOnce({
    data: { cancelBooking: { id: 'booking', status: 'CANCELLED' } },
  });
  const ui = await render(sheet());
  await fireEvent.press(ui.getByRole('button', { name: 'Hủy chuyến' }));
  expect(mockCancel).not.toHaveBeenCalled();
  await fireEvent.changeText(ui.getByLabelText('Lý do hủy không bắt buộc'), '  Đổi kế hoạch  ');
  await fireEvent.press(ui.getByRole('button', { name: 'Hủy đặt chỗ' }));
  expect(mockCancel).toHaveBeenCalledWith({
    variables: { id: 'booking', explanation: 'Đổi kế hoạch' },
  });
  expect(mockClearCodes).toHaveBeenCalledWith('passenger', 'booking');
  expect(mockReplace).toHaveBeenCalledWith({
    pathname: '/booking/[id]',
    params: { id: 'booking' },
  });
});

it('refreshes on rejection and removes cancellation when boarding is confirmed', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  try {
    mockCancel.mockRejectedValueOnce(new Error('Already boarded'));
    const ui = await render(sheet());
    await fireEvent.press(ui.getByRole('button', { name: 'Hủy chuyến' }));
    await fireEvent.press(ui.getByRole('button', { name: 'Hủy đặt chỗ' }));
    expect(alert).toHaveBeenCalled();
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(mockClearCodes).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
    await ui.rerender(sheet({ ...view, boardedAt: '2026-12-07T00:00:00Z' }));
    expect(ui.queryByRole('button', { name: 'Hủy chuyến' })).toBeNull();
    expect(ui.queryByRole('button', { name: 'Hủy đặt chỗ' })).toBeNull();
  } finally {
    alert.mockRestore();
  }
});
