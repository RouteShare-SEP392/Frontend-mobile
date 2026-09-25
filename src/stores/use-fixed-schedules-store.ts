import { create } from 'zustand';
import { FPT_HCMC, MapLocation } from '@/constants/map-locations';
import { SAVED_PLACES } from '@/constants/saved-places';

export interface FixedSchedule {
  id: string;
  title: string;
  time: string;
  days: string[];
  /** Route of the schedule — lets a tap fill the whole search form, not just time/days. */
  origin?: MapLocation;
  destination?: MapLocation;
}

const HOME = SAVED_PLACES[0].location;

// Mock data. No fixed-schedule backend/API exists yet, so this store is the
// single in-app source of truth for it.
const INITIAL_SCHEDULES: FixedSchedule[] = [
  {
    id: '1',
    title: 'Sáng đi học / đi làm',
    time: '07:00',
    days: ['T2', 'T3', 'T4', 'T5', 'T6'],
    origin: HOME,
    destination: FPT_HCMC,
  },
  {
    id: '2',
    title: 'Chiều về nhà',
    time: '17:30',
    days: ['T2', 'T3'],
    origin: FPT_HCMC,
    destination: HOME,
  },
];

interface FixedSchedulesState {
  schedules: FixedSchedule[];
  addSchedule: (schedule: Omit<FixedSchedule, 'id'>) => void;
  updateSchedule: (id: string, schedule: Omit<FixedSchedule, 'id'>) => void;
  removeSchedule: (id: string) => void;
}

export const useFixedSchedulesStore = create<FixedSchedulesState>((set) => ({
  schedules: INITIAL_SCHEDULES,
  addSchedule: (schedule) =>
    set((state) => ({
      schedules: [...state.schedules, { ...schedule, id: Date.now().toString() }],
    })),
  // Merge, so editing title/time/days on the schedules screen keeps the route.
  updateSchedule: (id, schedule) =>
    set((state) => ({
      schedules: state.schedules.map((s) => (s.id === id ? { ...s, ...schedule, id } : s)),
    })),
  removeSchedule: (id) =>
    set((state) => ({
      schedules: state.schedules.filter((s) => s.id !== id),
    })),
}));

export function formatScheduleRoute(schedule: FixedSchedule): string | null {
  if (!schedule.origin || !schedule.destination) return null;
  return `${schedule.origin.label} → ${schedule.destination.label}`;
}
