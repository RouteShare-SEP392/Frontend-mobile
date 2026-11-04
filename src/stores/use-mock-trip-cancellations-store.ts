import { create } from 'zustand';
import type { TrustImpact } from '@/lib/trip-cancellation';

export interface MockTripCancellation {
  reason: string;
  confirmedCount: number;
  pendingCount: number;
  impact: TrustImpact;
}

// Mock data, kept in memory only: the real trip stays open and passengers are not told.
interface MockTripCancellationsState {
  cancellations: Record<string, MockTripCancellation>;
  cancelTrip: (tripId: string, cancellation: MockTripCancellation) => void;
  undoCancel: (tripId: string) => void;
  resetCancellations: () => void;
}

export const useMockTripCancellationsStore = create<MockTripCancellationsState>((set) => ({
  cancellations: {},
  cancelTrip: (tripId, cancellation) =>
    set((state) => ({ cancellations: { ...state.cancellations, [tripId]: cancellation } })),
  undoCancel: (tripId) =>
    set((state) => {
      const { [tripId]: _removed, ...cancellations } = state.cancellations;
      return { cancellations };
    }),
  resetCancellations: () => set({ cancellations: {} }),
}));
