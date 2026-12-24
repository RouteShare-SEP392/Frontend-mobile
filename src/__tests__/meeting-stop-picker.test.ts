import { newStopSession, subscribeToStopReview, shareStopReview } from '../lib/stop-review-session';
import { suggestions, stopTime, accessLabel, getOptionTiming } from '../lib/meeting-stop-options';

it('counts distinct stops, pins the selected fourth and preserves expansion', () => {
  expect(suggestions(['a', 'a', 'b', 'c', 'd'], 'd', 3, false)).toEqual(['a', 'b', 'd']);
  expect(suggestions(['a', 'b'], 'b', 1, false)).toEqual(['b']);
  expect(suggestions(['a', 'b'], 'b', 1, true)).toEqual(['a', 'b']);
});

it('returns an updated quote only to the open originating search', () => {
  const session = newStopSession(),
    listener = jest.fn();
  const unsubscribe = subscribeToStopReview(session, listener);
  const preview = { tripId: 'trip' } as never;
  shareStopReview(newStopSession(), preview);
  expect(listener).not.toHaveBeenCalled();
  shareStopReview(session, preview);
  unsubscribe();
  shareStopReview(session, preview);
  expect(listener).toHaveBeenCalledTimes(1);
});

it('keeps the date at Vietnam midnight and omits repeated dates for departures', () => {
  const now = Date.parse('2026-12-23T23:30:00+07:00');
  const next = '2026-12-24T00:04:00+07:00';
  expect(stopTime('2026-12-23T23:55:00+07:00', now)).toBe('23:55');
  expect(stopTime(next, now)).toContain('24 Th12 2026');
  expect(accessLabel(420, now, next)).toBe('Di chuyển ~7 phút · Nên đi lúc 23:57');
  expect(accessLabel(420, Date.parse(next) - 180000, next)).toContain('trễ 4 phút');
  expect(accessLabel(420, now, '2026-12-24T07:38:00+07:00')).toBe(
    'Di chuyển ~7 phút · Nên đi lúc 07:31',
  );
});
it('updates late risk without counting intermediate waits twice', () => {
  const at = (minute: number) => Date.UTC(2026, 11, 25, 0, minute);
  const time = (minute: number, end: number | undefined = 0) =>
    getOptionTiming(at(49), at(75), 480, end, at(minute));
  expect(time(40).total).toBe(2040);
  expect(time(41).state).toBe('tight');
  expect(time(44).warning).toBe('Có thể trễ 3 phút');
  expect(time(49).state).toBe('expired');
  expect(getOptionTiming(at(49), at(75), undefined, 0, at(44)).total).toBeUndefined();
});
it('keeps displayed leg minutes consistent with the departure and arrival clocks', () => {
  const t = getOptionTiming(49 * 60000 + 30000, 75 * 60000 + 50000, 1250, 0, 0);
  expect(t.displayMinutes).toBe(t.accessMinutes! + t.rideMinutes + t.exitMinutes!);
  expect(t.rideMinutes).toBe(26);
});
