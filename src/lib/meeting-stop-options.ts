import { formatVietnamTimeHm, formatVietnamDisplayTimestamp, vietnamDayKey } from './trip-calendar';
export function suggestions(
  ids: string[],
  current: string | undefined,
  n: number,
  expanded: boolean,
) {
  const all = [...new Set(ids)];
  if (expanded || all.length <= n) return all;
  const first = all.slice(0, n);
  if (current && all.includes(current) && !first.includes(current)) first[n - 1] = current;
  return first;
}

export function stopTime(iso: string, now: number) {
  return vietnamDayKey(iso) === vietnamDayKey(now)
    ? formatVietnamTimeHm(iso)
    : formatVietnamDisplayTimestamp(iso);
}
export function accessLabel(seconds: number | null | undefined, now: number, deadline?: string) {
  if (seconds == null) return 'Chưa rõ thời gian di chuyển';
  if (!seconds) return 'Ngay tại điểm đã chọn';
  const label = 'Di chuyển ~' + Math.ceil(seconds / 60) + ' phút';
  if (!deadline) return label;
  const latest = Date.parse(deadline) - seconds * 1000;
  const spare = Math.floor((latest - now) / 60000);
  if (spare < 0) return label + ' · Có thể trễ ' + -spare + ' phút';
  if (!spare) return label + ' · Sát giờ đón';
  const iso = new Date(latest).toISOString();
  const departure =
    vietnamDayKey(iso) === vietnamDayKey(deadline) ? formatVietnamTimeHm(iso) : stopTime(iso, now);
  return label + ' · Nên đi lúc ' + departure;
}
