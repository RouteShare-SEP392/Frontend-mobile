import { recurringSelection, recurringRequest } from '@/lib/recurring-trip-selection';
test('date deselection does not mutate template or include blocked dates', () => {
  const rows = [
    { localDate: '2026-11-05', state: 'ELIGIBLE' },
    { localDate: '2026-11-06', state: 'BLOCKED' },
    { localDate: '2026-11-07', state: 'ELIGIBLE' },
  ];
  expect(recurringSelection(rows, ['2026-11-05', '2026-11-06'])).toEqual(['2026-11-05']);
  expect(rows[1].state).toBe('BLOCKED');
});
test('an uncertain retry keeps the same key, different dates create a new operation', () => {
  const first = recurringRequest(null, 't', 1, ['b', 'a'], () => 'one');
  expect(recurringRequest(first, 't', 1, ['a', 'b'], () => 'two')).toBe(first);
  expect(recurringRequest(first, 't', 1, ['a'], () => 'two').key).toBe('two');
});
