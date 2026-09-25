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

function formatTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "07:30 · Ngày mai", "17:30 · T7, 27/09" */
export function formatTripDateTime(iso: string): string {
  const date = new Date(iso);
  const offset = dayOffset(date);
  let day: string;
  if (offset === 0) day = 'Hôm nay';
  else if (offset === 1) day = 'Ngày mai';
  else if (offset === -1) day = 'Hôm qua';
  else day = `${WEEK_DAYS[date.getDay()]}, ${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
  return `${formatTime(date)} · ${day}`;
}

/** Conversation list / bubbles: "14:05" today, "Hôm qua", else "25/09". */
export function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  const offset = dayOffset(date);
  if (offset === 0) return formatTime(date);
  if (offset === -1) return 'Hôm qua';
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
}

/** Bubble timestamp: always the clock time, prefixed with the day when not today. */
export function formatBubbleTime(iso: string): string {
  const date = new Date(iso);
  return dayOffset(date) === 0 ? formatTime(date) : `${formatMessageTime(iso)} ${formatTime(date)}`;
}
