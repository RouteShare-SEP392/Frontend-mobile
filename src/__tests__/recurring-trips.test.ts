import { buildOccurrences, recurringDayKeys, recurringDayLabel } from '@/lib/recurring-trips';
import {
  useRecurringTripsStore,
  type NewRecurringSeries,
} from '@/stores/use-recurring-trips-store';

// Saturday 17/10/2026, 23:30 in Vietnam: already Saturday locally, Sunday is tomorrow.
const NOW = Date.parse('2026-10-17T16:30:00Z');
const HOUR = 3600000;

describe('recurring dates', () => {
  it('covers tomorrow through today + 7 in Vietnam time, selected weekdays only', () => {
    expect(recurringDayKeys(['T7'], NOW)).toEqual(['2026-10-24']);
    expect(recurringDayKeys(['CN', 'T2'], NOW)).toEqual(['2026-10-18', '2026-10-19']);
    expect(recurringDayKeys(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], NOW)).toHaveLength(7);
    expect(recurringDayLabel('2026-10-19')).toBe('T2 · 19/10');
  });
  it('builds the departure in Vietnam time with the route duration', () => {
    const [trip] = buildOccurrences(['T2'], '07:30', 2 * HOUR, [], NOW);
    expect(trip.departureIso).toBe('2026-10-19T00:30:00.000Z');
    expect(trip.arrivalIso).toBe('2026-10-19T02:30:00.000Z');
  });
  it('flags overlaps but not trips that only touch end to start (BR-13)', () => {
    const at = (departureIso: string, arrivalIso: string) => [{ departureIso, arrivalIso }];
    const conflict = (busy: ReturnType<typeof at>) =>
      buildOccurrences(['T2'], '07:30', 2 * HOUR, busy, NOW)[0].conflict;
    expect(conflict(at('2026-10-19T01:00:00Z', '2026-10-19T03:00:00Z'))).toBe(true);
    expect(conflict(at('2026-10-19T02:30:00Z', '2026-10-19T03:00:00Z'))).toBe(false);
    expect(conflict(at('2026-10-18T22:00:00Z', '2026-10-19T00:30:00Z'))).toBe(false);
  });
});

describe('series store', () => {
  const series: NewRecurringSeries = {
    originLabel: 'A',
    destinationLabel: 'B',
    days: ['T2', 'T3'],
    time: '07:30',
    durationMs: HOUR,
    skippedDayKeys: ['2026-10-20'],
    trips: [],
  };
  const store = useRecurringTripsStore;
  beforeEach(() => store.getState().resetSeries());

  it('generates new dates once, and never a date the driver skipped', () => {
    store.getState().addSeries(series);
    store.getState().generateDue([], NOW);
    store.getState().generateDue([], NOW);
    expect(store.getState().series[0].trips.map((t) => t.dayKey)).toEqual(['2026-10-19']);
  });
  it('does not generate a date that overlaps a published trip', () => {
    store.getState().addSeries(series);
    store
      .getState()
      .generateDue(
        [{ departureIso: '2026-10-19T00:00:00Z', arrivalIso: '2026-10-19T01:00:00Z' }],
        NOW,
      );
    expect(store.getState().series[0].trips).toEqual([]);
  });
  it('keeps generated trips after stopping, and generates no more', () => {
    store.getState().addSeries({ ...series, days: ['T2'] });
    store.getState().generateDue([], NOW);
    store.getState().stopSeries(store.getState().series[0].id);
    store.getState().generateDue([], NOW + 7 * 86400000);
    expect(store.getState().series[0].trips).toHaveLength(1);
    expect(store.getState().series[0].status).toBe('STOPPED');
  });
});
