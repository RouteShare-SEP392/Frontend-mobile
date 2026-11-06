import { tripDayOptions } from './trip-calendar';

/** Provisional dates only; backend batch preview decides eligibility. */
export function recurringCalendar(
  weekdays: number[],
  time: string,
  now = Date.now(),
  minLeadMinutes = 0,
) {
  const days = tripDayOptions(now).map((day) => ({
    ...day,
    weekday: new Date(`${day.key}T12:00:00+07:00`).getUTCDay(),
    departureIso: /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
      ? new Date(`${day.key}T${time}:00+07:00`).toISOString()
      : null,
  }));
  const dates = weekdays
    .map((weekday) => {
      const offset = (weekday - days[0].weekday + 7) % 7;
      if (offset !== 0) return days[offset];
      return days[0].departureIso &&
        Date.parse(days[0].departureIso) >= now + minLeadMinutes * 60000
        ? days[0]
        : days[7];
    })
    .sort((a, b) => a.key.localeCompare(b.key));
  return {
    today: days[0],
    start: dates[0]?.key ?? days[0].key,
    end: dates.at(-1)?.key ?? days[7].key,
    dates,
  };
}
