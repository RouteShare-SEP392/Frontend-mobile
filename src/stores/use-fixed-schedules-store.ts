import { create } from 'zustand';

export interface FixedSchedule {
  id: string;
  title: string;
  time: string;
  days: string[];
}

// Mock data — matches the two examples originally shown on the Home
// screen's "Lịch trình cố định" card. No fixed-schedule backend/API exists
// yet, so this store is the single in-app source of truth for it.
const INITIAL_SCHEDULES: FixedSchedule[] = [
  { id: '1', title: 'Sáng đi học / đi làm', time: '07:00', days: ['T2', 'T3', 'T4', 'T5', 'T6'] },
  { id: '2', title: 'Chiều về nhà', time: '17:30', days: ['T2', 'T3'] },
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
  updateSchedule: (id, schedule) =>
    set((state) => ({
      schedules: state.schedules.map((s) => (s.id === id ? { ...schedule, id } : s)),
    })),
  removeSchedule: (id) =>
    set((state) => ({
      schedules: state.schedules.filter((s) => s.id !== id),
    })),
}));
