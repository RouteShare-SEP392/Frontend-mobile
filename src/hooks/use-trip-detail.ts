/**
 * useTripDetail — master hook for the trip detail screen.
 *
 * Owns all screen-level state (seat counter, note, bottom-sheet index) and
 * delegates data fetching + fare calculation to `useTripFare`.
 *
 * Keeping this hook separate from the screen component means:
 *  - The screen file is pure JSX (~150 lines).
 *  - Business logic (e.g. future `createBooking` mutation) lives here, not in
 *    the render function.
 */

import { useState, useMemo, useRef } from 'react';
import { Dimensions, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet from '@gorhom/bottom-sheet';
import { useMutation } from '@apollo/client/react';
import { useTripFare } from '@/hooks/use-trip-fare';
import { useTripSearchStore } from '@/stores/use-search-store';
import { formatVnd } from '@/lib/cost-estimate';
import { REQUEST_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutations';
import { MY_BOOKINGS_QUERY } from '@/graphql/queries/booking.queries';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SHEET_DEFAULT_RATIO = 0.52;

export function useTripDetail() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tripId, id } = useLocalSearchParams<{ tripId?: string; id?: string }>();
  const effectiveTripId = tripId || id;

  // ── Fare, stops, driver info (Apollo) ────────────────────────────────────
  const fare = useTripFare(effectiveTripId);

  const { trip, maxSeats } = fare;

  // ── Seats counter ────────────────────────────────────────────────────────
  const seatsNeeded = useTripSearchStore((s) => s.seatsNeeded);
  const [requestedSeats, setSeats] = useState(Math.max(1, seatsNeeded));
  const seats = Math.min(requestedSeats, maxSeats);

  const handleIncrement = () => {
    if (seats < maxSeats) setSeats(seats + 1);
  };
  const handleDecrement = () => {
    if (seats > 1) setSeats(seats - 1);
  };

  // ── Note to driver ───────────────────────────────────────────────────────
  const [message, setMessage] = useState('');

  // ── Bottom sheet refs & state ────────────────────────────────────────────
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['18%', '62%', '92%'], []);
  const [sheetIndex, setSheetIndex] = useState(1);

  // ── Map fit padding (leaves room for the bottom sheet) ──────────────────
  const fitPadding = useMemo(
    () => ({
      top: insets.top + 80,
      bottom: SCREEN_HEIGHT * SHEET_DEFAULT_RATIO + 24,
    }),
    [insets.top],
  );

  // ── Total price label ───────────────────────────────────────────────────
  const totalLabel = useMemo(
    () => formatVnd(fare.pricePerSeat * seats),
    [fare.pricePerSeat, seats],
  );

  // ── Request Booking Mutation ───────────────────────────────────────────
  const [requestBooking] = useMutation<{
    requestBooking: { id: string; bookingCode: string; status: string };
  }>(REQUEST_BOOKING_MUTATION, {
    refetchQueries: [{ query: MY_BOOKINGS_QUERY }],
  });

  // ── Submit booking ───────────────────────────────────────────────────────
  const handleSubmitBooking = async () => {
    if (!effectiveTripId) {
      Alert.alert('Lỗi', 'Không tìm thấy thông tin chuyến đi.');
      return;
    }

    if (!fare.pickup || !fare.dropoff) {
      Alert.alert('Chưa chọn điểm', 'Vui lòng chọn điểm đón và điểm trả.');
      return;
    }

    try {
      const res = await requestBooking({
        variables: {
          input: {
            tripId: effectiveTripId,
            pickupStopId: fare.pickup.id,
            dropoffStopId: fare.dropoff.id,
            seatsBooked: seats,
          },
        },
      });

      const booking = res.data?.requestBooking;

      router.push({
        pathname: '/booking-status',
        params: {
          bookingId: booking?.id ?? '',
          tripId: effectiveTripId ?? '',
          tripCode: booking?.bookingCode ?? trip.tripCode,
          driverName: trip.driver.name,
          driverInitials: trip.driver.initials,
          driverRating: String(trip.driver.rating),
          driverPhone: trip.driver.phone,
          vehicleName: trip.driver.vehicleName,
          vehiclePlate: trip.driver.vehiclePlate,
          vehicleColor: trip.driver.vehicleColor,
          pickupLabel: fare.pickup?.label ?? 'Điểm đón',
          dropoffLabel: fare.dropoff?.label ?? 'Điểm trả',
          departureLabel: fare.departureLabel,
          seats: String(seats),
          totalPrice: totalLabel,
          message,
          isInstant: String(booking?.status === 'CONFIRMED'),
        },
      });
    } catch (err: unknown) {
      const messageText =
        err instanceof Error ? err.message : 'Không thể gửi yêu cầu đặt chỗ. Vui lòng thử lại sau.';
      Alert.alert('Đặt chỗ thất bại', messageText);
    }
  };

  return {
    // data
    fare,
    trip,
    // seat counter
    seats,
    maxSeats,
    totalLabel,
    handleIncrement,
    handleDecrement,
    // note
    message,
    setMessage,
    // booking
    handleSubmitBooking,
    // bottom sheet
    sheetRef,
    snapPoints,
    sheetIndex,
    setSheetIndex,
    // map
    fitPadding,
  };
}
