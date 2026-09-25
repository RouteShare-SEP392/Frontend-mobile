/** Weekday labels ordered Monday → Sunday, as shown in day-picker chips. */
export const ALL_DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

/** Mon–Fri — default for recurring trips (đi học / đi làm). */
export const WEEKDAYS = ALL_DAYS.slice(0, 5);

/** Indexed by `Date.getDay()` (0 = Sunday). */
export const WEEK_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/** "T2 – T6", "Cả tuần", or the plain list ("T2, T4"). */
export function formatDays(days: string[]): string {
  if (days.length === 5 && WEEKDAYS.every((d) => days.includes(d))) {
    return 'T2 – T6';
  }
  if (days.length === 7) return 'Cả tuần';
  return ALL_DAYS.filter((d) => days.includes(d)).join(', ');
}
