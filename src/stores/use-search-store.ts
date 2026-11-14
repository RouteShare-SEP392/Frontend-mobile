import { create } from 'zustand';
import { STUDENT_CULTURAL_HOUSE, FPT_HCMC, MapLocation } from '@/constants/map-locations';

function getLocalDateString(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** Nearest upcoming quarter-hour, e.g. 13:56 → "14:00" — never defaults to a time already in the past. */
function getNextQuarterHour(date: Date): string {
  const roundedMinutes = Math.ceil(date.getMinutes() / 15) * 15;
  let hour = date.getHours();
  let minute = roundedMinutes;
  if (minute === 60) {
    minute = 0;
    hour = (hour + 1) % 24;
  }
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/** Max entries kept in "Tìm gần đây" — shown on Home and the search screen. */
const MAX_RECENT_SEARCHES = 5;

export interface RecentSearch {
  id: string;
  origin: MapLocation;
  destination: MapLocation;
  fixedTime: string;
}

function isSameLocation(a: MapLocation, b: MapLocation): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

/** Vehicle filter for a passenger search — CAR covers both 4- and 7-seat cars. */
export type VehicleFilter = 'ALL' | 'CAR' | 'MOTORBIKE';

/** A motorbike trip carries exactly one passenger. */
export const MOTORBIKE_MAX_SEATS = 1;

export interface TripSearchState {
  origin: MapLocation | null;
  destination: MapLocation | null;
  departureDate: string;
  fixedTime: string;
  seatsNeeded: number;
  vehicleFilter: VehicleFilter;
  // In-memory only (no persistent storage package yet) — cleared on app restart.
  recentSearches: RecentSearch[];
  setOrigin: (origin: MapLocation) => void;
  setDestination: (destination: MapLocation) => void;
  swapLocations: () => void;
  setDepartureDate: (date: string) => void;
  setFixedTime: (time: string) => void;
  setSeatsNeeded: (seats: number) => void;
  setVehicleFilter: (filter: VehicleFilter) => void;
  addRecentSearch: () => void;
  applyRecentSearch: (recent: RecentSearch) => void;
  reset: () => void;
}

export const useTripSearchStore = create<TripSearchState>((set) => ({
  origin: FPT_HCMC,
  destination: STUDENT_CULTURAL_HOUSE,
  departureDate: getLocalDateString(new Date()),
  fixedTime: getNextQuarterHour(new Date()),
  seatsNeeded: 1,
  vehicleFilter: 'ALL',
  recentSearches: [],
  setOrigin: (origin) => set({ origin }),
  setDestination: (destination) => set({ destination }),
  swapLocations: () =>
    set((state) => ({
      origin: state.destination,
      destination: state.origin,
    })),
  setDepartureDate: (departureDate) => set({ departureDate }),
  setFixedTime: (fixedTime) => set({ fixedTime }),
  setSeatsNeeded: (seatsNeeded) => set({ seatsNeeded }),
  setVehicleFilter: (vehicleFilter) =>
    set((state) => ({
      vehicleFilter,
      seatsNeeded:
        vehicleFilter === 'MOTORBIKE'
          ? Math.min(state.seatsNeeded, MOTORBIKE_MAX_SEATS)
          : state.seatsNeeded,
    })),
  addRecentSearch: () =>
    set((state) => {
      if (!state.origin || !state.destination) return state;
      const { origin, destination } = state;
      // Same route searched again moves to the top instead of duplicating.
      const others = state.recentSearches.filter(
        (r) => !(isSameLocation(r.origin, origin) && isSameLocation(r.destination, destination)),
      );
      const entry: RecentSearch = {
        id: Date.now().toString(),
        origin: state.origin,
        destination: state.destination,
        fixedTime: state.fixedTime,
      };
      return { recentSearches: [entry, ...others].slice(0, MAX_RECENT_SEARCHES) };
    }),
  applyRecentSearch: (recent) =>
    set({
      origin: recent.origin,
      destination: recent.destination,
      fixedTime: recent.fixedTime,
    }),
  reset: () =>
    set({
      origin: FPT_HCMC,
      destination: STUDENT_CULTURAL_HOUSE,
      departureDate: getLocalDateString(new Date()),
      fixedTime: getNextQuarterHour(new Date()),
      seatsNeeded: 1,
      vehicleFilter: 'ALL',
    }),
}));
