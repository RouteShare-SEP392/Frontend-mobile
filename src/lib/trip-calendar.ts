const DAY_MS = 86400000;
const VIETNAM_OFFSET_MS = 7 * 3600000;

export function vietnamDayKey(input: string | number | Date = Date.now()): string {
  const ms =
    input instanceof Date ? input.getTime() : typeof input === 'number' ? input : Date.parse(input);
  return Number.isFinite(ms) ? new Date(ms + VIETNAM_OFFSET_MS).toISOString().slice(0, 10) : '';
}

/** End is exclusive: midnight after today + 7, in Vietnam. */
export function tripHorizon(now = Date.now()) {
  const start = Math.floor((now + VIETNAM_OFFSET_MS) / DAY_MS) * DAY_MS - VIETNAM_OFFSET_MS;
  return { start, end: start + 8 * DAY_MS };
}

export function isWithinTripHorizon(input: string | number, now = Date.now()): boolean {
  const ms = typeof input === 'number' ? input : Date.parse(input);
  const { start, end } = tripHorizon(now);
  return ms >= start && ms < end;
}

/** Date pickers return nominal calendar dates in the device timezone. */
export function calendarDayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function calendarDayInHorizon(date: Date, now = Date.now()): boolean {
  return isWithinTripHorizon(`${calendarDayKey(date)}T00:00:00+07:00`, now);
}

export function tripDayOptions(now = Date.now()) {
  const { start } = tripHorizon(now);
  return Array.from({ length: 8 }, (_, offset) => {
    const date = new Date(start + offset * DAY_MS);
    const key = vietnamDayKey(date);
    const label = formatVietnamWeekdayDate(date, 'short');
    return { key, label, shortLabel: offset === 0 ? 'Hôm nay' : offset === 1 ? 'Ngày mai' : label };
  });
}

export function formatVietnamTimeHm(iso?: string | null): string | undefined {
  if (!iso) return undefined;
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return undefined;
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

export function formatVietnamDisplayDate(iso?: string | Date | null): string {
  if (!iso) return '';
  const dayKey = vietnamDayKey(iso);
  if (!dayKey) return '';
  const [year, month, day] = dayKey.split('-');
  return day + ' Th' + Number(month) + ' ' + year;
}

export function formatVietnamDisplayTimestamp(iso?: string | null): string {
  const time = formatVietnamTimeHm(iso);
  return time ? time + ', ' + formatVietnamDisplayDate(iso) : '';
}

export function formatVietnamWeekdayDate(date: Date, weekday: 'short' | 'long' = 'long') {
  const day = formatVietnamDisplayDate(date);
  if (!day) return 'Chưa rõ ngày';
  const name = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    weekday,
  }).format(date);
  return name.charAt(0).toUpperCase() + name.slice(1) + ', ' + day;
}

export function tripDateWeekdayLabel(iso: string): string {
  return formatVietnamWeekdayDate(new Date(iso));
}

export function tripDepartureLabel(iso: string, now = Date.now()) {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return 'Chưa có giờ khởi hành';
  const time = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
  const key = vietnamDayKey(date);
  const label =
    key === vietnamDayKey(now)
      ? 'Hôm nay'
      : key === vietnamDayKey(tripHorizon(now).start + DAY_MS)
        ? 'Ngày mai'
        : formatVietnamDisplayDate(date);
  return time + ', ' + label;
}

const WEEKDAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/**
 * First day in the search horizon on or after `fromKey` ("YYYY-MM-DD") whose weekday is in `days`
 * ("T2"…"CN"). Falls back to the first matching day from today when none is left after `fromKey`.
 */
export function firstRecurringDayKey(
  fromKey: string,
  days: string[],
  now = Date.now(),
): string | null {
  const matches = tripDayOptions(now)
    .map((option) => option.key)
    .filter((key) => days.includes(WEEKDAY_LABELS[new Date(`${key}T00:00:00Z`).getUTCDay()]));
  return matches.find((key) => key >= fromKey) ?? matches[0] ?? null;
}
