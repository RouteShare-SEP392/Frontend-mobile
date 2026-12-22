import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import BookingDetailScreen from '../../app/booking/[id]';
jest.mock('@/components/booking/history-route-map', () => ({ HistoryRouteMap: () => null }));
jest.mock('@/components/reviews/booking-review-action', () => ({
  BookingReviewAction: () => null,
}));
jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ user: { id: 'passenger' } }) }));
const mockRouter = { back: jest.fn(), dismissTo: jest.fn(), canGoBack: jest.fn(() => true) };
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => ({ id: 'booking' }),
  useFocusEffect: jest.fn(),
  useIsFocused: () => true,
}));
jest.mock('@apollo/client/react', () => ({
  useMutation: () => [jest.fn(), { loading: false }],
  useQuery: (query: { definitions: { name?: { value: string } }[] }) => ({
    data: query.definitions.some((def) => def.name?.value === 'TripDetail')
      ? {
          tripDetail: {
            stops: [],
            driver: { avatarUrl: 'https://example.test/avatar' },
            vehicle: { photoUrl: 'https://example.test/car', vehicleType: 'CAR_4_SEATS' },
          },
        }
      : {
          booking: {
            id: 'booking',
            tripId: 'trip',
            bookingCode: 'RS123',
            status: 'COMPLETED',
            seatsBooked: 1,
            driverDisplayName: 'Phạm Phúc',
            vehicleLabel: 'Toyota Vios',
            pickupLabel: 'A',
            dropoffLabel: 'B',
            requestedAt: '2029-12-31T16:58:00Z',
            bookedDistanceMeters: 12000,
            boardedAt: '2030-01-01T01:02:00Z',
            alightedAt: '2030-01-01T01:29:00Z',
            plannedPickupTime: '2030-01-01T01:00:00Z',
            plannedDropoffTime: '2030-01-01T02:00:00Z',
            estimatedTotalAmount: '10000',
          },
        },
    loading: false,
    refetch: jest.fn(async () => {}),
  }),
}));
beforeEach(() => {
  jest.clearAllMocks();
  mockRouter.canGoBack.mockReturnValue(true);
});
it('shows the trip date, signed vehicle photo and one-tap Home in booking history', async () => {
  const screen = await render(<BookingDetailScreen />);
  expect(screen.getByText('23:58, 31 Th12 2029')).toBeTruthy();
  expect(screen.getByText('12 km · 27 phút')).toBeTruthy();
  expect(screen.getByText('09:00')).toBeTruthy();
  expect(screen.getByText('Dự kiến · Đã xuống xe: 08:29 · Sớm hơn giờ dự kiến')).toBeTruthy();
  expect(screen.getByText('08:00')).toBeTruthy();
  expect(screen.getByText('Hẹn đón · Đã đón: 08:02')).toBeTruthy();
  expect(screen.queryByLabelText('Ảnh đại diện tài xế Phạm Phúc')).toBeNull();
  expect(screen.getByLabelText('Ảnh xe Toyota Vios').props.source.uri).toBe(
    'https://example.test/car',
  );
  await fireEvent.press(screen.getByLabelText('Về trang chủ'));
  expect(mockRouter.dismissTo).toHaveBeenCalledWith('/(tabs)');
});
it('falls back to Home when booking detail has no previous screen', async () => {
  mockRouter.canGoBack.mockReturnValue(false);
  const screen = await render(<BookingDetailScreen />);
  await fireEvent.press(screen.getByLabelText('Quay lại'));
  expect(mockRouter.dismissTo).toHaveBeenCalledWith('/(tabs)');
});
