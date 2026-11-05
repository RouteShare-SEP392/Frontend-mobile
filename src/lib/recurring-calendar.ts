import { tripDayOptions, tripHorizon, vietnamDayKey } from './trip-calendar';

/** Provisional dates only; backend batch preview decides eligibility. */
export function recurringCalendar(weekdays: number[], time: string, now = Date.now()) {
  const days = tripDayOptions(now).map((day) => ({
    ...day,
    weekday: new Date(`${day.key}T12:00:00+07:00`).getUTCDay(),
    departureIso: /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
      ? new Date(`${day.key}T${time}:00+07:00`).toISOString()
      : null,
  }));
  return {
    today: days[0],
    start: vietnamDayKey(tripHorizon(now).start + 86400000),
    end: days[7].key,
    dates: days.slice(1).filter((day) => weekdays.includes(day.weekday)),
  };
}
