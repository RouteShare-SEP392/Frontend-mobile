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
  const iso = new Date(Date.parse(deadline) - Math.ceil(seconds / 60) * 60000).toISOString();
  const departure =
    vietnamDayKey(iso) === vietnamDayKey(deadline) ? formatVietnamTimeHm(iso) : stopTime(iso, now);
  return label + ' · Nên đi lúc ' + departure;
}

export function getOptionTiming(
  pickup: number,
  dropoff: number,
  access: number | undefined,
  exit: number | undefined,
  now: number,
) {
  const start = access == null ? undefined : pickup - access * 1000;
  const end = exit == null ? undefined : dropoff + exit * 1000;
  const total = start == null || end == null ? undefined : (end - start) / 1000;
  const state =
    pickup <= now
      ? 'expired'
      : start == null
        ? 'unknown'
        : start < now
          ? 'late'
          : start - now < 60000
            ? 'tight'
            : 'ready';
  const warning =
    state === 'expired'
      ? 'Đã quá giờ đón'
      : state === 'late'
        ? 'Có thể trễ ' + Math.ceil((now - start!) / 60000) + ' phút'
        : state === 'tight'
          ? 'Sát giờ đón'
          : total == null
            ? 'Chưa rõ thời gian di chuyển'
            : undefined;
  const minutes = (ms: number) => Math.floor(ms / 60000);
  const rideMinutes = minutes(dropoff) - minutes(pickup);
  const accessMinutes = start == null ? undefined : Math.ceil(access! / 60);
  const exitMinutes = end == null ? undefined : Math.ceil(exit! / 60);
  return {
    start,
    end,
    total,
    state,
    warning,
    rideMinutes,
    accessMinutes,
    exitMinutes,
    displayStart: accessMinutes == null ? undefined : pickup - accessMinutes * 60000,
    displayEnd: exitMinutes == null ? undefined : dropoff + exitMinutes * 60000,
    displayMinutes:
      accessMinutes == null || exitMinutes == null
        ? undefined
        : rideMinutes + accessMinutes + exitMinutes,
  };
}
