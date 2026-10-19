import {
  tripHorizon,
  vietnamDayKey,
  isWithinTripHorizon,
  calendarDayInHorizon,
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
