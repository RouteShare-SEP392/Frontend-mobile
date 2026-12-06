import { dropoffTimeLabel } from '@/lib/dropoff-time-label';

it.each([
  ['2026-12-06T08:59:59+07:00', 'Sớm hơn giờ dự kiến'],
  ['2026-12-06T02:00:59Z', 'Đúng giờ dự kiến'],
  ['2026-12-06T09:01:00+07:00', 'Muộn hơn giờ dự kiến'],
  ['2026-12-07T09:00:00+07:00', 'Muộn hơn giờ dự kiến'],
  [null, undefined],
  ['invalid', undefined],
])('compares actual time %s with the saved plan at minute precision', (actual, expected) => {
  expect(dropoffTimeLabel('2026-12-06T09:00:00+07:00', actual)).toBe(expected);
});

it('does not classify when there is no valid saved plan', () => {
  const actual = '2026-12-06T09:00:00+07:00';
  expect(dropoffTimeLabel(undefined, actual)).toBeUndefined();
  expect(dropoffTimeLabel('invalid', actual)).toBeUndefined();
});
