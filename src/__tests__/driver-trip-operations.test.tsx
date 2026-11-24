import React from 'react';
import { AppState } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { MockedProvider } from '@apollo/client/testing/react';
import { DriverTripOperations } from '@/components/booking/driver-trip-operations';
import {
  DRIVER_TRIP_BOOKINGS_QUERY,
  DRIVER_TRIP_SUMMARY_QUERY,
} from '@/graphql/queries/booking.queries';
import { CONFIRM_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutations';
// Native opacity animations need an attached native view; this test exercises booking state.
jest.mock('react-native/src/private/animated/NativeAnimatedHelper');
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useFocusEffect: jest.fn(),
  useIsFocused: () => true,
}));
const originalAppState = Object.getOwnPropertyDescriptor(AppState, 'currentState');
beforeEach(() => {
  Object.defineProperty(AppState, 'currentState', { value: 'active', configurable: true });
});
afterEach(() => {
  if (originalAppState) Object.defineProperty(AppState, 'currentState', originalAppState);
});
// This integration renders and refreshes multiple Apollo queries after approval.
jest.setTimeout(20000);
const booking = {
  __typename: 'BookingDto',
  id: 'booking',
  bookingCode: 'RS123',
  tripId: 'trip',
  status: 'CONFIRMED',
  fareStatus: 'ESTIMATED',
  totalAmount: null,
  collectionState: 'UNFINALIZED',
  receiptConfirmedAt: null,
  exemptionReason: null,
  supportsDropoffSettlement: true,
  boardedAt: null,
  alightedAt: null,
  cancellationReasonCode: null,
  seatsBooked: 1,
  estimatedTotalAmount: '15000',
  originalAcceptedPickupTime: '2099-10-21T10:00:00Z',
  replacementTripId: null,
  plannedPickupTime: '2099-10-21T10:00:00Z',
  plannedDropoffTime: '2099-10-21T10:30:00Z',
  pickupLabel: 'Điểm B',
  dropoffLabel: 'Điểm C',
  pickupLatitude: 10,
  pickupLongitude: 106,
  dropoffLatitude: 11,
  dropoffLongitude: 107,
  expiresAt: null,
  requestedAt: '2099-10-21T09:00:00Z',
  confirmedAt: null,
  rejectionReasonCode: null,
  driverRejectionExplanation: null,
  passengerDisplayName: 'Nguyễn An',
  driverDisplayName: 'Tài xế',
  vehicleLabel: 'Toyota',
  vehiclePlate: '51A-12345',
};
it('approves a request and refreshes confirmed passengers and interval seats', async () => {
  let approved = false;
  const mocks = [
    ...['PENDING', 'CONFIRMED'].map((status) => ({
      request: {
        query: DRIVER_TRIP_BOOKINGS_QUERY,
        variables: { tripId: 'trip', status, first: 20 },
      },
      maxUsageCount: 20,
      result: () => ({
        data: {
          driverTripBookings: {
            items:
              status === 'PENDING'
                ? approved
                  ? []
                  : [{ ...booking, status: 'PENDING', expiresAt: booking.plannedPickupTime }]
                : approved
                  ? [booking]
                  : [],
            hasNextPage: false,
            endCursor: null,
          },
        },
      }),
    })),
    {
      request: { query: DRIVER_TRIP_SUMMARY_QUERY, variables: { tripId: 'trip' } },
      maxUsageCount: 20,
      result: () => ({
        data: {
          driverTripSummary: {
            finalizedTotalAmount: null,
            platformFee: null,
            driverEarnings: null,
            collectedAmount: null,
            uncollectedAmount: null,
            mapBookings: [],
            totalSeats: 3,
            pendingCount: approved ? 0 : 1,
            nextPendingPickup: approved ? null : booking.plannedPickupTime,
            confirmedCount: approved ? 1 : 0,
            passengerJourneys: approved ? 1 : 0,
            intervals: [
              {
                tripLegId: 'leg',
                startFraction: '0',
                endFraction: '1',
                fromLabel: 'Điểm B',
                toLabel: 'Điểm C',
                reservedSeats: approved ? 1 : 0,
                availableSeats: approved ? 2 : 3,
              },
            ],
          },
        },
      }),
    },
    {
      request: { query: CONFIRM_BOOKING_MUTATION, variables: { id: 'booking' } },
      result: () => {
        approved = true;
        return { data: { confirmBooking: booking } };
      },
    },
  ];
  const screen = await render(
    <MockedProvider mocks={mocks}>
      <DriverTripOperations tripId="trip" accepting />
    </MockedProvider>,
  );
  const approve = await screen.findByLabelText('Duyệt yêu cầu của Nguyễn An');
  expect(screen.getByText('15.000 đ')).toBeTruthy();
  expect(screen.getByLabelText('1 yêu cầu chờ duyệt')).toBeTruthy();
  await fireEvent.press(approve);
  await screen.findByText('1 đặt chỗ · 1 lượt khách');
  await fireEvent.press(screen.getByLabelText('Khách đã xác nhận'));
  expect(await screen.findByText('Nguyễn An')).toBeTruthy();
  expect(screen.getByText('15.000 đ')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Ghế theo chặng'));
  expect(screen.getByLabelText('Còn 2/3 ghế trống')).toBeTruthy();
  await waitFor(() => expect(screen.queryByLabelText('Duyệt yêu cầu của Nguyễn An')).toBeNull());
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: 'Yêu cầu chờ duyệt' })).toBeNull(),
  );
  expect(screen.getByText('Không có yêu cầu chờ')).toBeTruthy();
});
