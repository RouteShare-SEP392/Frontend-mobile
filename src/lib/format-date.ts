import { calendarDayKey, formatVietnamDisplayDate } from '@/lib/trip-calendar';
import { WEEK_DAYS } from '@/lib/format-days';

const DAY_MS = 1000 * 60 * 60 * 24;

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** Whole days between today and `date` (0 = today, 1 = tomorrow, -1 = yesterday). */
function dayOffset(date: Date): number {
  return Math.round((startOfDay(date) - startOfDay(new Date())) / DAY_MS);
}

export function formatTime(input: Date | string): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "07:30, Ngày mai", "17:30, T7, 27 Th9 2026" */
export function formatTripDateTime(iso: string): string {
  const date = new Date(iso);
  const offset = dayOffset(date);
  let day: string;
  if (offset === 0) day = 'Hôm nay';
  else if (offset === 1) day = 'Ngày mai';
  else if (offset === -1) day = 'Hôm qua';
  else day = `${WEEK_DAYS[date.getDay()]}, ${formatVietnamDisplayDate(calendarDayKey(date))}`;
  return `${formatTime(date)}, ${day}`;
}

/** Conversation list / bubbles: "14:05" today, "Hôm qua", else "25 Th9 2026". */
export function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  const offset = dayOffset(date);
  if (offset === 0) return formatTime(date);
  if (offset === -1) return 'Hôm qua';
  return `${formatVietnamDisplayDate(calendarDayKey(date))}`;
}

/** Chat day separator pill: "Hôm nay", "Hôm qua", else "T7, 26 Th9 2026". */
export function formatChatDay(iso: string): string {
  const date = new Date(iso);
  const offset = dayOffset(date);
  if (offset === 0) return 'Hôm nay';
  if (offset === -1) return 'Hôm qua';
  return `${WEEK_DAYS[date.getDay()]}, ${formatVietnamDisplayDate(calendarDayKey(date))}`;
}

/** Bubble timestamp: always the clock time, prefixed with the day when not today. */
export function formatBubbleTime(iso: string): string {
  const date = new Date(iso);
  return dayOffset(date) === 0
    ? formatTime(date)
    : `${formatTime(date)}, ${formatMessageTime(iso)}`;
}

/** "T7, 26 Th9 2026" — always explicit, never "Ngày mai". */
export function formatShortDay(date: Date): string {
  return `${WEEK_DAYS[date.getDay()]}, ${formatVietnamDisplayDate(calendarDayKey(date))}`;
}

/**
 * "07:30, T7, 26 Th9 2026" — for search results, where the day must be compared
 * with the day the passenger searched for (relative words would be ambiguous).
 */
export function formatTimeWithDay(iso: string): string {
  const date = new Date(iso);
  return `${formatTime(date)}, ${formatShortDay(date)}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return startOfDay(a) === startOfDay(b);
}

/** "YYYY-MM-DD" + "HH:MM" → local Date. */
export function toLocalDateTime(dateStr: string, time: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [h, min] = time.split(':').map(Number);
  return new Date(y, m - 1, d, h, min);
}
