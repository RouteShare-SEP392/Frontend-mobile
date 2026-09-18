import { create } from 'zustand';

export interface TripSearchState {
  origin: string;
  destination: string;
  departureDate: string;
  seatsNeeded: number;
  setOrigin: (origin: string) => void;
  setDestination: (destination: string) => void;
  setDepartureDate: (date: string) => void;
  setSeatsNeeded: (seats: number) => void;
  reset: () => void;
}

export const useTripSearchStore = create<TripSearchState>((set) => ({
  origin: 'FPT University HCMC',
  destination: 'Chợ Bến Thành, Q.1',
  departureDate: new Date().toISOString().split('T')[0],
  seatsNeeded: 1,
  setOrigin: (origin) => set({ origin }),
  setDestination: (destination) => set({ destination }),
  setDepartureDate: (departureDate) => set({ departureDate }),
  setSeatsNeeded: (seatsNeeded) => set({ seatsNeeded }),
  reset: () =>
    set({
      origin: 'FPT University HCMC',
      destination: 'Chợ Bến Thành, Q.1',
      departureDate: new Date().toISOString().split('T')[0],
      seatsNeeded: 1,
    }),
}));
