import { create } from 'zustand';
import { MapLocation } from '@/constants/map-locations';

export interface FixedSchedule {
  id: string;
  title: string;
  time: string;
  days: string[];
  /** Route of the schedule — lets a tap fill the whole search form, not just time/days. */
  origin?: MapLocation;
  destination?: MapLocation;
}

// Mock data. No fixed-schedule backend/API exists yet, so this store is the
// single in-app source of truth for it.
const INITIAL_SCHEDULES: FixedSchedule[] = [];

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
