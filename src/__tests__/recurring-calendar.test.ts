import { recurringCalendar } from '@/lib/recurring-calendar';

it('previews tomorrow through day seven in Vietnam, including next Thursday rather than today', () => {
  const result = recurringCalendar([1, 2, 4, 6], '17:30', Date.parse('2026-11-05T10:51:00Z'));
  expect(result.today.weekday).toBe(4);
  expect(result.start).toBe('2026-11-07');
  expect(result.end).toBe('2026-11-12');
  expect(result.dates.map((d) => d.key)).toEqual([
    '2026-11-07',
    '2026-11-09',
    '2026-11-10',
    '2026-11-12',
  ]);
  expect(result.dates[0].departureIso).toBe('2026-11-07T10:30:00.000Z');
});
it('uses the Vietnam calendar across midnight and year boundaries', () => {
  const result = recurringCalendar(
    [0, 1, 2, 3, 4, 5, 6],
    '00:05',
    Date.parse('2026-12-31T18:00:00Z'),
  );
  expect(result.today.key).toBe('2027-01-01');
  expect(result.start).toBe('2027-01-02');
  expect(result.end).toBe('2027-01-08');
  expect(result.dates).toHaveLength(7);
});
it('keeps an empty selection empty and invalid time unsendable', () => {
  expect(recurringCalendar([], '17:30').dates).toEqual([]);
  expect(recurringCalendar([1], '25:30').dates[0].departureIso).toBeNull();
});

it('uses today at the configured lead boundary and otherwise next week, never both', () => {
  const now = Date.parse('2026-11-05T10:00:00Z');
  expect(recurringCalendar([2, 4, 6], '17:30', now, 15).dates.map((d) => d.key)).toEqual([
    '2026-11-05',
    '2026-11-07',
    '2026-11-10',
  ]);
  expect(recurringCalendar([4], '17:15', now, 15).dates.map((d) => d.key)).toEqual(['2026-11-05']);
  expect(recurringCalendar([4], '17:15', now, 16).dates.map((d) => d.key)).toEqual(['2026-11-12']);
});
