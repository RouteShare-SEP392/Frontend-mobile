import { create } from 'zustand';
import { BookingStatus } from '@/types';
import { MyBooking } from '@/types/booking';
import { MOCK_BOOKING_HISTORY, MOCK_UPCOMING_BOOKINGS } from '@/mocks/booking-mock-data';

// Mock-only store so cancel / rate actually change what the screens show.
// Replaced by Apollo queries + mutations once the booking API exists.
interface BookingsState {
  upcoming: MyBooking[];
  history: MyBooking[];
  cancelBooking: (id: string) => void;
  rateBooking: (id: string, stars: number) => void;
}

export const useBookingsStore = create<BookingsState>((set) => ({
  upcoming: MOCK_UPCOMING_BOOKINGS,
  history: MOCK_BOOKING_HISTORY,
  cancelBooking: (id) =>
    set((state) => {
      const booking = state.upcoming.find((b) => b.id === id);
      if (!booking) return state;
      const cancelled: MyBooking = {
        ...booking,
        status: BookingStatus.CANCELLED,
        endedReason: 'Bạn đã hủy chuyến',
      };
      return {
        upcoming: state.upcoming.filter((b) => b.id !== id),
        history: [cancelled, ...state.history],
      };
    }),
  rateBooking: (id, stars) =>
    set((state) => ({
      history: state.history.map((b) => (b.id === id ? { ...b, myRating: stars } : b)),
    })),
}));

export function useBooking(id: string | undefined): MyBooking | undefined {
  return useBookingsStore(
    (state) => state.upcoming.find((b) => b.id === id) ?? state.history.find((b) => b.id === id),
  );
}
