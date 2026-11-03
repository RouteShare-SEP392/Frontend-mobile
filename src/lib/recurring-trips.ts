import { WEEK_DAYS } from '@/lib/format-days';
import { tripHorizon, vietnamDayKey } from '@/lib/trip-calendar';

const DAY_MS = 86400000;

export interface TimeRange {
  departureIso: string;
  arrivalIso: string;
}
export interface RecurringOccurrence extends TimeRange {
  dayKey: string;
  conflict: boolean;
}

function weekdayOf(dayKey: string): string {
  return WEEK_DAYS[new Date(`${dayKey}T00:00:00Z`).getUTCDay()];
}

/** "T2 · 18/10" for a Vietnam calendar day. */
export function recurringDayLabel(dayKey: string): string {
  const [, month, day] = dayKey.split('-');
  return `${weekdayOf(dayKey)} · ${day}/${month}`;
}

/** Generation window: tomorrow through today + 7, Vietnam time, selected weekdays only. */
export function recurringDayKeys(days: readonly string[], now = Date.now()): string[] {
  const { start } = tripHorizon(now);
  return Array.from({ length: 7 }, (_, i) => vietnamDayKey(start + (i + 1) * DAY_MS)).filter(
    (key) => days.includes(weekdayOf(key)),
  );
}

export function rangesOverlap(a: TimeRange, b: TimeRange): boolean {
  return (
    Date.parse(a.departureIso) < Date.parse(b.arrivalIso) &&
    Date.parse(b.departureIso) < Date.parse(a.arrivalIso)
  );
}

export function buildOccurrences(
  days: readonly string[],
  time: string,
  durationMs: number,
  busy: readonly TimeRange[],
  now = Date.now(),
): RecurringOccurrence[] {
  return recurringDayKeys(days, now).map((dayKey) => {
    const start = Date.parse(`${dayKey}T${time}:00+07:00`);
    const range = {
      departureIso: new Date(start).toISOString(),
      arrivalIso: new Date(start + durationMs).toISOString(),
    };
    return { ...range, dayKey, conflict: busy.some((other) => rangesOverlap(range, other)) };
  });
}
