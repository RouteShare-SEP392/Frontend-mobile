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
import { Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet from '@gorhom/bottom-sheet';
import { useTripFare } from '@/hooks/use-trip-fare';
import { useTripSearchStore } from '@/stores/use-search-store';
import { formatVnd } from '@/lib/cost-estimate';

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

  // ── Submit booking ───────────────────────────────────────────────────────
  const handleSubmitBooking = () => {
    router.push({
      pathname: '/booking-status',
      params: {
        tripId: effectiveTripId ?? '',
        tripCode: trip.tripCode,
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
      },
    });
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
