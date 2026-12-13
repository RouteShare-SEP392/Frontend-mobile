import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { MockedProvider } from '@apollo/client/testing/react';
import MyTripsScreen from '@app/(tabs)/my-trips';
import TripHistoryScreen from '@app/trip-history';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import {
  MY_BOOKINGS_QUERY,
  MY_TRIP_PENDING_BOOKING_COUNTS_QUERY,
} from '@/graphql/queries/booking.queries';
import { tripDayOptions } from '@/lib/trip-calendar';
import { useTripSearchStore } from '@/stores/use-search-store';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
  useFocusEffect: (effect: () => (() => void) | undefined) =>
    jest.requireActual('react').useEffect(effect, [effect]),
}));
jest.mock('@/hooks/use-is-driver-approved', () => ({ useIsDriverApproved: () => false }));
const tomorrow = `${tripDayOptions()[1].key}T09:00:00+07:00`;
const booking = (id: string, status: 'CONFIRMED' | 'CANCELLED') => ({
  __typename: 'BookingDto',
  id,
  bookingCode: `RS-${id}`,
  tripId: 'trip-1',
  isRecurringTrip: false,
  recurringEnrollment: null,
  baseAmount: null,
  discountPercent: null,
  discountAmount: null,
  platformFee: null,
  driverEarnings: null,
  status,
  fareStatus: 'ESTIMATED',
  totalAmount: null,
  boardedAt: null,
  alightedAt: null,
  cancellationReasonCode: null,
  cancellationExplanation: null,
  collectionState: 'UNFINALIZED',
  receiptConfirmedAt: null,
  receiptMethod: null,
  walletHeldVnd: null,
  walletReleasedVnd: null,
  walletOriginalHoldVnd: null,
  farePlatformFeePercent: null,
  walletDriverCreditVnd: null,
  exemptionReason: null,
  supportsDropoffSettlement: true,
  seatsBooked: 1,
  estimatedTotalAmount: '45000',
  originalAcceptedPickupTime: tomorrow,
  replacementTripId: null,
  plannedPickupTime: tomorrow,
  plannedDropoffTime: tomorrow,
  pickupLabel: 'A',
  pickupMeetingLabel: null,
  dropoffMeetingLabel: null,
  dropoffLabel: 'B',
  pickupLatitude: 10,
  pickupLongitude: 106,
  dropoffLatitude: 10.1,
  dropoffLongitude: 106.1,
  expiresAt: null,
  requestedAt: tomorrow,
  confirmedAt: null,
  rejectionReasonCode: null,
  driverRejectionExplanation: null,
  passengerDisplayName: 'Khách',
  driverDisplayName: 'Quốc Huy',
  driverAvatarUrl: null,
  vehiclePhotoUrl: null,
  estimatedFareDetails: null,
  vehicleLabel: 'Honda City',
  vehiclePlate: '51A-12345',
  vehicleType: 'CAR_4_SEATS',
});
const mocks = [
  {
    request: { query: MY_PUBLISHED_TRIPS_QUERY },
    result: { data: { myPublishedTrips: [] } },
    maxUsageCount: 10,
  },
  {
    request: { query: MY_BOOKINGS_QUERY, variables: { scope: 'PASSENGER', first: 100 } },
    result: {
      data: {
        myBookings: {
          items: [booking('active', 'CONFIRMED'), booking('ended', 'CANCELLED')],
          hasNextPage: false,
          endCursor: null,
        },
      },
    },
    maxUsageCount: 10,
  },
  {
    request: { query: MY_TRIP_PENDING_BOOKING_COUNTS_QUERY },
    result: { data: { myTripPendingBookingCounts: [] } },
    maxUsageCount: 10,
  },
];

test('shows today and upcoming days instead of a history tab', async () => {
  const view = await render(
    <MockedProvider mocks={mocks}>
      <MyTripsScreen />
    </MockedProvider>,
  );
  expect(view.getByRole('tab', { name: 'Hôm nay' })).toBeTruthy();
  expect(view.queryByText('Lịch sử')).toBeNull();
  await fireEvent.press(view.getByRole('tab', { name: 'Sắp tới' }));
  await waitFor(() => expect(view.getByText('Quốc Huy')).toBeTruthy());
  await fireEvent.press(view.getByLabelText('Lọc ngày Ngày mai, 1 chuyến'));
  expect(view.getByText('Quốc Huy')).toBeTruthy();
}, 15000);

test('keeps ended bookings accessible on the separate history screen', async () => {
  const view = await render(
    <MockedProvider mocks={mocks}>
      <TripHistoryScreen />
    </MockedProvider>,
  );
  expect(await view.findByText('Đặt lại →')).toBeTruthy();
  expect(view.queryByText('Yêu cầu đã được hủy.')).toBeNull();
  expect(view.getByText('Lịch sử chuyến đi')).toBeTruthy();
  const initialSearch = useTripSearchStore.getState();
  try {
    await fireEvent.press(view.getByText('Đặt lại →'));
    expect(useTripSearchStore.getState()).toMatchObject({
      origin: { label: 'A', latitude: 10, longitude: 106 },
      destination: { label: 'B', latitude: 10.1, longitude: 106.1 },
    });
  } finally {
    useTripSearchStore.setState(initialSearch);
  }
}, 15000);
