import { formatVietnamDisplayDate, formatVietnamTimeHm, vietnamDayKey } from '@/lib/trip-calendar';
import { formatVietnamTimestamp, getStopDepartureBounds } from './publish-trip-schedule';

export function stopDepartureFields(iso: string) {
  if (!Number.isFinite(Date.parse(iso))) return { date: '', time: '' };
  return { time: formatVietnamTimeHm(iso) ?? '', date: vietnamDayKey(iso) };
}

export function formatStopDate(date: string) {
  return formatVietnamDisplayDate(date);
}

export function formatStopTimeInput(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
}

export function stopDepartureIso(date: string, time: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const ms = Date.parse(`${date}T${time}:00+07:00`);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
}

export function stopDepartureWindow(arrivalIso: string, limit: number) {
  const { minMinuteMs, maxMinuteMs } = getStopDepartureBounds(arrivalIso, limit);
  const minIso = new Date(minMinuteMs).toISOString();
  const maxIso = new Date(maxMinuteMs).toISOString();
  return {
    minMinuteMs,
    maxMinuteMs,
    minLabel: formatVietnamTimestamp(minIso),
    maxLabel: formatVietnamTimestamp(maxIso),
    dates: [...new Set([stopDepartureFields(arrivalIso).date, stopDepartureFields(maxIso).date])],
  };
}
