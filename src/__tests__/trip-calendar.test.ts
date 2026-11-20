import {
  tripHorizon,
  vietnamDayKey,
  isWithinTripHorizon,
  calendarDayInHorizon,
  firstRecurringDayKey,
} from '@/lib/trip-calendar';

const now = Date.parse('2026-10-17T16:30:00Z'); // 23:30 Vietnam, independent of device timezone.
it('includes the whole seventh following date across a Vietnam midnight boundary', () => {
  expect(vietnamDayKey(now)).toBe('2026-10-17');
  expect(tripHorizon(now)).toEqual({
    start: Date.parse('2026-10-16T17:00:00Z'),
    end: Date.parse('2026-10-24T17:00:00Z'),
  });
  expect(isWithinTripHorizon('2026-10-24T16:59:59.999Z', now)).toBe(true);
  expect(isWithinTripHorizon('2026-10-24T17:00:00Z', now)).toBe(false);
  expect(isWithinTripHorizon('2026-10-16T16:59:59Z', now)).toBe(false);
  expect(calendarDayInHorizon(new Date(2026, 9, 24), now)).toBe(true);
  expect(calendarDayInHorizon(new Date(2026, 9, 25), now)).toBe(false);
});

describe('firstRecurringDayKey', () => {
  const friday = Date.parse('2026-11-20T01:00:00Z'); // Friday 20/11, 08:00 Vietnam.
  it('moves a Friday start to the next chosen weekday', () => {
    expect(firstRecurringDayKey('2026-11-20', ['T3', 'T4', 'T5'], friday)).toBe('2026-11-24');
  });
  it('keeps a start date that is already a chosen weekday', () => {
    expect(firstRecurringDayKey('2026-11-20', ['T6'], friday)).toBe('2026-11-20');
  });
  it('falls back to the first match from today when none is left after the start', () => {
    expect(firstRecurringDayKey('2026-11-26', ['T2'], friday)).toBe('2026-11-23');
  });
  it('returns null without weekdays', () => {
    expect(firstRecurringDayKey('2026-11-20', [], friday)).toBeNull();
  });
});
