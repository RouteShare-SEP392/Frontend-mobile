import { create } from 'zustand';
import { buildOccurrences, type TimeRange } from '@/lib/recurring-trips';

export interface RecurringTrip extends TimeRange {
  dayKey: string;
}

export interface RecurringSeries {
  id: string;
  originLabel: string;
  destinationLabel: string;
  days: string[];
  time: string;
  durationMs: number;
  status: 'ACTIVE' | 'STOPPED';
  trips: RecurringTrip[];
  /** Dates the driver chose to skip; never generated later. */
  skippedDayKeys: string[];
}

export type NewRecurringSeries = Omit<RecurringSeries, 'id' | 'status'>;

// Mock data, kept in memory only: the generated trips are not real trips.
interface RecurringTripsState {
  series: RecurringSeries[];
  addSeries: (series: NewRecurringSeries) => void;
  stopSeries: (id: string) => void;
  generateDue: (publishedTrips: readonly TimeRange[], now?: number) => void;
  resetSeries: () => void;
}

export const useRecurringTripsStore = create<RecurringTripsState>((set) => ({
  series: [],
  addSeries: (series) =>
    set((state) => ({
      series: [{ ...series, id: Date.now().toString(), status: 'ACTIVE' }, ...state.series],
    })),
  // Trips already generated stay as they are.
  stopSeries: (id) =>
    set((state) => ({
      series: state.series.map((s) => (s.id === id ? { ...s, status: 'STOPPED' } : s)),
    })),
  generateDue: (publishedTrips, now = Date.now()) =>
    set((state) => {
      const busy: TimeRange[] = [...publishedTrips, ...state.series.flatMap((s) => s.trips)];
      const series = state.series.map((s) => {
        if (s.status !== 'ACTIVE') return s;
        const known = new Set([...s.trips.map((t) => t.dayKey), ...s.skippedDayKeys]);
        const due = buildOccurrences(s.days, s.time, s.durationMs, busy, now)
          .filter((o) => !known.has(o.dayKey) && !o.conflict)
          .map(({ dayKey, departureIso, arrivalIso }) => ({ dayKey, departureIso, arrivalIso }));
        busy.push(...due);
        return due.length ? { ...s, trips: [...s.trips, ...due] } : s;
      });
      return series.some((s, i) => s !== state.series[i]) ? { series } : state;
    }),
  resetSeries: () => set({ series: [] }),
}));
