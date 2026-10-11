import {
  computePublishSchedule,
  getStopDepartureBounds,
  combineVietnamDateTime,
} from '../lib/publish-trip-schedule';
import fixtures from './fixtures/trip-schedule.json';
it.each(fixtures)('matches the shared BE schedule fixture $departureIso', (fixture) => {
  const result = computePublishSchedule(
    fixture.departureIso,
    fixture.legDurationsSeconds,
    fixture.waypointDepartures,
    fixture.maxStopWaitMinutes,
  );
  expect(result.isValid).toBe(true);
  expect(result.stops.map((s) => s.arrivalIso)).toEqual(fixture.arrivalIsos);
});
it('preserves invalid selected departure but invalidates the schedule', () => {
  const iso = '2026-10-12T01:00:00Z';
  const chosen = '2026-10-12T00:55:00Z';
  const schedule = computePublishSchedule(iso, [1800, 1800], [chosen], 30);
  expect(schedule.isValid).toBe(false);
  expect(schedule.stops[1].departureIso).toBe(chosen);
  expect(schedule.waypointErrors[0]).toBeTruthy();
});
it('defaults unselected departure to the exact ETA and rejects a changed limit', () => {
  const iso = '2026-10-12T01:00:00Z';
  expect(computePublishSchedule(iso, [61, 60], [undefined], 30).stops[1].departureIso).toBe(
    '2026-10-12T01:01:01.000Z',
  );
  expect(computePublishSchedule(iso, [1800, 1800], ['2026-10-12T02:00:00Z'], 20).isValid).toBe(
    false,
  );
});
it('bounds selectable minute timestamps rather than rounding outside the limit', () => {
  expect(getStopDepartureBounds('2026-10-12T16:59:31Z', 30)).toEqual({
    minMinuteMs: Date.parse('2026-10-12T17:00:00Z'),
    maxMinuteMs: Date.parse('2026-10-12T17:29:00Z'),
  });
});
it('combines a calendar date with Vietnam time and rejects invalid clock inputs', () => {
  expect(combineVietnamDateTime(new Date(2026, 9, 12), '08:00')).toBe('2026-10-12T01:00:00.000Z');
  expect(combineVietnamDateTime(new Date(2026, 9, 12), '25:00')).toBeNull();
});
