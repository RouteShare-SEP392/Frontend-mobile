import { create } from 'zustand';
import type { GeoAddress } from '@/types/trip';

const DEFAULT_ORIGIN: GeoAddress = {
  label: 'FPT University HCMC',
  latitude: 10.8411,
  longitude: 106.8098,
};

const DEFAULT_DESTINATION: GeoAddress = {
  label: 'Chợ Bến Thành, Q.1',
  latitude: 10.772,
  longitude: 106.698,
};

export interface TripSearchState {
  origin: GeoAddress | null;
  destination: GeoAddress | null;
  departureDate: string;
  fixedTime: string;
  seatsNeeded: number;
  setOrigin: (origin: GeoAddress | null) => void;
  setDestination: (destination: GeoAddress | null) => void;
  setDepartureDate: (date: string) => void;
  setFixedTime: (time: string) => void;
  setSeatsNeeded: (seats: number) => void;
  reset: () => void;
}

export const useTripSearchStore = create<TripSearchState>((set) => ({
  origin: DEFAULT_ORIGIN,
  destination: DEFAULT_DESTINATION,
  departureDate: new Date().toISOString().split('T')[0],
  fixedTime: '07:00',
  seatsNeeded: 1,
  setOrigin: (origin) => set({ origin }),
  setDestination: (destination) => set({ destination }),
  setDepartureDate: (departureDate) => set({ departureDate }),
  setFixedTime: (fixedTime) => set({ fixedTime }),
  setSeatsNeeded: (seatsNeeded) => set({ seatsNeeded }),
  reset: () =>
    set({
      origin: DEFAULT_ORIGIN,
      destination: DEFAULT_DESTINATION,
      departureDate: new Date().toISOString().split('T')[0],
      fixedTime: '07:00',
      seatsNeeded: 1,
    }),
}));
