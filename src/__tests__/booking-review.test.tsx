import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import BookingReviewScreen from '../../app/booking/review';
import { useTripSearchStore as mockSearchStore } from '@/stores/use-search-store';

jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ user: { id: 'alice' } }) }));
const mockPersist = jest.fn().mockResolvedValue(undefined);
jest.mock('@/lib/pending-booking-requests', () => ({
  requests: { add: (...args: unknown[]) => mockPersist(...args), remove: async () => {} },
}));
const mockCreate = jest.fn();
let mockInstantBooking = false;
let mockLuggage: string | undefined;
let mockRouteParams: Record<string, string>;
const mockPreviewInput = jest.fn();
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
  mockRouteParams = {
    source: 'search',
    pickupLabel: 'Điểm đón',
    pickupLat: '10.8',
    pickupLng: '106.7',
    dropoffLabel: 'Điểm trả',
    dropoffLat: '10.9',
    dropoffLng: '106.8',
    seats: '1',
  };
  mockPreviewInput.mockClear();
  mockSearchStore.setState({
    origin: { label: 'Điểm đón', latitude: 10.8, longitude: 106.7 },
    destination: { label: 'Điểm trả', latitude: 10.9, longitude: 106.8 },
  });
});
const mockTripId = '11111111-1111-4111-8111-111111111111';
jest.mock('expo-router', () => ({
  useFocusEffect: jest.fn(),
  useLocalSearchParams: () => ({ tripId: mockTripId, ...mockRouteParams }),
  useRouter: () => mockRouter,
}));
jest.mock('@/components/booking/booking-journey-map', () => ({ BookingJourneyMap: () => null }));
jest.mock('@/components/map/map-picker-modal', () => ({ MapPickerModal: () => null }));
jest.mock('@apollo/client/react', () => ({
  useMutation: () => [mockCreate],
  useQuery: (
    query: { definitions: { name: { value: string } }[] },
    options: { skip?: boolean; variables: { input?: unknown } },
  ) => {
    if (options.skip) return { loading: false };
    if (options.variables.input) mockPreviewInput(options.variables.input);
    return {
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
                originalEstimatedTotalAmount: '14990.00',
                repeatPassengerDiscountPercent: 20,
                estimatedFareDetails: {
                  baseAmount: '13626.36',
                  platformFee: '1363.64',
                  discountAmount: '2998.00',
                  roundingAdjustment: '8.00',
                },
                plannedPickupTime: '2030-01-01T01:00:00Z',
                plannedDropoffTime: '2030-01-01T02:00:00Z',
              },
            },
      refetch: jest.fn(),
      loading: false,
    };
  },
}));

it('previews the selected search coordinates and seats even when the global search draft differs', async () => {
  mockRouteParams = {
    source: 'search',
    pickupLabel: 'Điểm A',
    pickupLat: '10.761',
    pickupLng: '106.652',
    dropoffLabel: 'Điểm B',
    dropoffLat: '10.892',
    dropoffLng: '106.743',
    seats: '3',
  };
  await render(<BookingReviewScreen />);
  expect(mockPreviewInput).toHaveBeenCalledWith({
    tripId: mockTripId,
    pickup: { latitude: 10.761, longitude: 106.652 },
    dropoff: { latitude: 10.892, longitude: 106.743 },
    pickupLabel: 'Điểm A',
    dropoffLabel: 'Điểm B',
    seatsBooked: 3,
  });
});

it('does not price a trip opened without explicit endpoints even when old search locations exist', async () => {
  mockRouteParams = {};
  await render(<BookingReviewScreen />);
  expect(mockPreviewInput).not.toHaveBeenCalled();
});

it('keeps the searched seat count and presents passenger ETA without a second seat selector', async () => {
  mockSearchStore.setState({ seatsNeeded: 2 });
  mockRouteParams.seats = '2';
  try {
    const view = await render(<BookingReviewScreen />);
    expect(view.getByText('Bạn đang đặt: 2 chỗ')).toBeTruthy();
    expect(view.queryByLabelText('Tăng số chỗ')).toBeNull();
    expect(view.queryByText('Điểm gặp trên tuyến')).toBeNull();
    expect(view.queryByLabelText('Chỉnh điểm đón')).toBeNull();
    expect(view.queryByLabelText('Chỉnh điểm trả')).toBeNull();
    expect(view.queryByText('Không có điểm dừng trong chặng')).toBeNull();
    expect(view.getByText(/Lên xe ·/)).toBeTruthy();
    expect(view.getByText(/Xuống xe ·/)).toBeTruthy();
    expect(view.getByText('Tổng dự kiến')).toBeTruthy();
    expect(view.queryByText('Ưu đãi khách quen (20%)')).toBeNull();
    expect(view.getAllByText('12.000 đ')).toHaveLength(2);
    await fireEvent.press(
      view.getByRole('button', { name: /Chi tiết giá dự kiến/, expanded: false }),
    );
    expect(view.getByText('Ưu đãi khách quen (20%)')).toBeTruthy();
    expect(view.getByText('13.626 đ')).toBeTruthy();
    expect(view.getByText('1.364 đ')).toBeTruthy();
    expect(view.queryByText(/Giá dự kiến dựa trên chặng đi/)).toBeNull();
    await fireEvent.press(view.getByRole('button', { name: 'Giải thích giá dự kiến' }));
    expect(view.getByText(/Giá dự kiến dựa trên chặng đi/)).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Giải thích giá dự kiến' }));
    expect(view.queryByText(/Giá dự kiến dựa trên chặng đi/)).toBeNull();
    expect(view.queryByText('Làm tròn')).toBeNull();
    expect(view.getAllByText('12.000 đ')).toHaveLength(2);
    await fireEvent.press(
      view.getByRole('button', { name: /Chi tiết giá dự kiến/, expanded: true }),
    );
    expect(view.queryByText('Phí nền tảng')).toBeNull();
    expect(view.getByText('Hành lý: Vali vừa')).toBeTruthy();
    expect(view.queryByText('Chờ tài xế duyệt')).toBeNull();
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
  mockRouteParams.seats = '2';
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
          acceptedEstimatedTotalVnd: 12000,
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

it('compares updated fares and times against the selected search result', async () => {
  mockSearchStore.setState({ seatsNeeded: 1 });
  Object.assign(mockRouteParams, { searchedPickup: '2030-01-01T01:10:00Z', searchedFare: '11000' });
  const view = await render(<BookingReviewScreen />);
  expect(view.getByText(/giờ đón.*tổng dự kiến đã thay đổi/)).toBeTruthy();
});

it('blocks a preview for another passage even when requested coordinates match', async () => {
  Object.assign(mockRouteParams, {
    pickupTripLegId: 'a',
    dropoffTripLegId: 'b',
    pickupFraction: '0',
    dropoffFraction: '1',
  });
  const view = await render(<BookingReviewScreen />);
  expect(view.getByText('Tìm lại chuyến')).toBeTruthy();
  expect(view.queryByText(/Còn 3 chỗ/)).toBeNull();
});

it('preserves the exact submitted quote and request id on unknown outcome even after pickup', async () => {
  const clock = jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2030-01-01T00:59:00Z'));
  mockCreate.mockClear();
  mockCreate
    .mockRejectedValueOnce(new Error('network'))
    .mockResolvedValueOnce({ data: { createBooking: { id: 'recovered' } } });
  try {
    const view = await render(<BookingReviewScreen />);
    await fireEvent.press(view.getByLabelText('Gửi yêu cầu đặt chỗ'));
    clock.mockReturnValue(Date.parse('2030-01-01T01:01:00Z'));
    await fireEvent.press(await view.findByLabelText('Kiểm tra lại'));
    expect(mockCreate).toHaveBeenCalledTimes(2);
    expect(mockCreate.mock.calls[1][0].variables.input).toEqual(
      mockCreate.mock.calls[0][0].variables.input,
    );
  } finally {
    clock.mockRestore();
  }
});
it('disables a fresh booking at the exact pickup deadline', async () => {
  const clock = jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2030-01-01T01:00:00Z'));
  mockCreate.mockClear();
  try {
    const view = await render(<BookingReviewScreen />);
    expect(view.getByText('Tìm chuyến khác')).toBeTruthy();
    await fireEvent.press(view.getByLabelText('Gửi yêu cầu đặt chỗ'));
    expect(mockCreate).not.toHaveBeenCalled();
  } finally {
    clock.mockRestore();
  }
});

it('sends one mutation for two taps while the first request is in flight', async () => {
  let finish!: (result: unknown) => void;
  mockCreate.mockClear();
  mockCreate.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  const view = await render(<BookingReviewScreen />);
  const button = view.getByLabelText('Gửi yêu cầu đặt chỗ');
  await fireEvent.press(button);
  await fireEvent.press(button);
  expect(mockCreate).toHaveBeenCalledTimes(1);
  finish({ data: { createBooking: { id: 'one-request' } } });
  await waitFor(() =>
    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: '/booking/[id]',
      params: { id: 'one-request' },
    }),
  );
});

it('does not dispatch if protected persistence fails', async () => {
  mockCreate.mockClear();
  mockPersist.mockRejectedValueOnce(new Error('full'));
  const view = await render(<BookingReviewScreen />);
  await fireEvent.press(view.getByLabelText('Gửi yêu cầu đặt chỗ'));
  expect(mockCreate).not.toHaveBeenCalled();
});
