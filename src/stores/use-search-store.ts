import { create } from 'zustand';

import { BEN_THANH_MARKET, FPT_HCMC, MapLocation } from '@/constants/map-locations';

export interface TripSearchState {
  origin: MapLocation;
  destination: MapLocation;
  departureDate: string;
  seatsNeeded: number;
  setOrigin: (origin: MapLocation) => void;
  setDestination: (destination: MapLocation) => void;
  swapLocations: () => void;
  setDepartureDate: (date: string) => void;
  setSeatsNeeded: (seats: number) => void;
  reset: () => void;
}

export const useTripSearchStore = create<TripSearchState>((set) => ({
  origin: FPT_HCMC,
  destination: BEN_THANH_MARKET,
  departureDate: new Date().toISOString().split('T')[0],
  seatsNeeded: 1,
  setOrigin: (origin) => set({ origin }),
  setDestination: (destination) => set({ destination }),
  swapLocations: () =>
    set((state) => ({
      origin: state.destination,
      destination: state.origin,
    })),
  setDepartureDate: (departureDate) => set({ departureDate }),
  setSeatsNeeded: (seatsNeeded) => set({ seatsNeeded }),
  reset: () =>
    set({
      origin: FPT_HCMC,
      destination: BEN_THANH_MARKET,
      departureDate: new Date().toISOString().split('T')[0],
      seatsNeeded: 1,
    }),
}));
