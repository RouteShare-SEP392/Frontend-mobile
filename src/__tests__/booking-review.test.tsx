import { useEmergencyContactsStore } from '@/stores/use-emergency-contacts-store';
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import BookingReviewScreen from '../../app/booking/review';
import { useTripSearchStore as mockSearchStore } from '@/stores/use-search-store';

const mockCreate = jest.fn();
let mockInstantBooking = false;
let mockLuggage: string | undefined;
const mockRouter = {
  back: jest.fn(),
  replace: jest.fn(),
  navigate: jest.fn(),
  dismissTo: jest.fn(),
  push: jest.fn(),
};
beforeEach(() => {
  mockInstantBooking = false;
  mockLuggage = 'MEDIUM';
  useEmergencyContactsStore.setState({
    contacts: [
      { id: 'contact-test', name: 'Liên hệ kiểm thử', phone: '0900000000', relationship: 'Bạn' },
    ],
  });
  mockSearchStore.setState({
    origin: { label: 'Điểm đón', latitude: 10.8, longitude: 106.7 },
    destination: { label: 'Điểm trả', latitude: 10.9, longitude: 106.8 },
  });
});
const mockTripId = '11111111-1111-4111-8111-111111111111';
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ tripId: mockTripId }),
  useRouter: () => mockRouter,
}));
jest.mock('@/components/booking/booking-journey-map', () => ({ BookingJourneyMap: () => null }));
jest.mock('@/components/map/map-picker-modal', () => ({ MapPickerModal: () => null }));
jest.mock('@apollo/client/react', () => ({
  useMutation: () => [mockCreate],
  useQuery: (query: { definitions: { name: { value: string } }[] }) => ({
    data:
      query.definitions[0].name.value === 'TripDetail'
        ? {
            tripDetail: {
              id: mockTripId,
              stops: [],
              driver: { fullName: 'Tài xế' },
              vehicle: {},
              isInstantBooking: mockInstantBooking,
              luggageAllowed: mockLuggage,
            },
          }
        : {
            bookingPreview: {
              tripId: mockTripId,
              pickupLabel: mockSearchStore.getState().origin!.label,
              dropoffLabel: mockSearchStore.getState().destination!.label,
              requestedPickupLatitude: mockSearchStore.getState().origin!.latitude,
              requestedPickupLongitude: mockSearchStore.getState().origin!.longitude,
              requestedDropoffLatitude: mockSearchStore.getState().destination!.latitude,
              requestedDropoffLongitude: mockSearchStore.getState().destination!.longitude,
              seatsBooked: mockSearchStore.getState().seatsNeeded,
              availableSeatsOnSegment: 3,
              estimatedTotalAmount: '12000.00',
              originalEstimatedTotalAmount: '15000.00',
              repeatPassengerDiscountPercent: 20,
              plannedPickupTime: '2030-01-01T01:00:00Z',
              plannedDropoffTime: '2030-01-01T02:00:00Z',
            },
          },
    refetch: jest.fn(),
    loading: false,
  }),
}));

it('keeps the searched seat count and presents passenger ETA without a second seat selector', async () => {
  mockSearchStore.setState({ seatsNeeded: 2 });
  try {
    const view = await render(<BookingReviewScreen />);
    expect(view.getByText('Bạn đang đặt: 2 chỗ')).toBeTruthy();
    expect(view.queryByLabelText('Tăng số chỗ')).toBeNull();
    expect(view.queryByText('Điểm gặp trên tuyến')).toBeNull();
    expect(view.queryByLabelText('Chỉnh điểm đón')).toBeNull();
    expect(view.queryByLabelText('Chỉnh điểm trả')).toBeNull();
    expect(view.queryByText('Không có điểm nghỉ trong chặng')).toBeNull();
    expect(view.getByText(/Đón bạn ·/)).toBeTruthy();
    expect(view.getByText('Dự kiến · 2 chỗ')).toBeTruthy();
    expect(view.getByText('Khách quen −20%')).toBeTruthy();
    expect(view.getByText('Hành lý: Vali vừa')).toBeTruthy();
    expect(view.getByText('Chờ tài xế duyệt')).toBeTruthy();
  } finally {
    mockSearchStore.setState({ seatsNeeded: 1 });
  }
});

it('distinguishes automatic approval without inventing missing luggage data', async () => {
  mockInstantBooking = true;
  mockLuggage = undefined;
  const view = await render(<BookingReviewScreen />);
  expect(view.getByText('Tự động xác nhận nếu đủ điều kiện')).toBeTruthy();
  expect(view.queryByText('Chờ tài xế duyệt')).toBeNull();
  expect(view.queryByText(/Hành lý:/)).toBeNull();
});

it('clears the search flow before opening the created booking above Home', async () => {
  const previousSearch = mockSearchStore.getState();
  mockSearchStore.setState({ seatsNeeded: 2, departureDate: '2030-01-01', fixedTime: '07:30' });
  mockCreate.mockClear();
  mockCreate.mockResolvedValue({ data: { createBooking: { id: 'booking-id' } } });
  try {
    const screen = await render(<BookingReviewScreen />);
    await fireEvent.press(screen.getByLabelText('Gửi yêu cầu đặt chỗ'));
    await waitFor(() =>
      expect(mockRouter.push).toHaveBeenCalledWith({
        pathname: '/booking/[id]',
        params: { id: 'booking-id' },
      }),
    );
    expect(mockCreate).toHaveBeenCalledWith({
      variables: {
        input: expect.objectContaining({
          acceptedPickupTime: '2030-01-01T01:00:00Z',
          acceptedRepeatPassengerDiscountPercent: 20,
        }),
      },
    });
    expect(mockSearchStore.getState().fixedTime).toBe('07:30');
    expect(mockRouter.dismissTo).toHaveBeenCalledWith('/(tabs)');
    expect(mockRouter.dismissTo.mock.invocationCallOrder[0]).toBeLessThan(
      mockRouter.push.mock.invocationCallOrder[0],
    );
  } finally {
    mockSearchStore.setState(previousSearch);
  }
});
