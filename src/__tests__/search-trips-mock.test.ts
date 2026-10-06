import { mockSearchTrips } from '@/mocks/search-trips-mock';
import { FPT_HCMC } from '@/constants/map-locations';

describe('mockSearchTrips departure date', () => {
  it('returns next-day departures when searching after all trips have left', () => {
    // Friday 25/09 15:15 — mock trips leave 07:30 / 07:45 / 08:00 daily.
    const results = mockSearchTrips(FPT_HCMC, '2026-09-25', '15:15');
    for (const trip of results) {
      const d = new Date(trip.departureAt);
      expect(d.getDate()).toBe(26);
      expect(d.getDay()).toBe(6); // Saturday
    }
  });

  it('keeps same-day departures at or after the requested time', () => {
    const results = mockSearchTrips(FPT_HCMC, '2026-09-25', '07:40');
    const trip1 = results.find((t) => t.id === 'trip-1')!; // 07:30, within 30 min tolerance
    const trip3 = results.find((t) => t.id === 'trip-3')!; // 08:00
    expect(new Date(trip1.departureAt).getDate()).toBe(25);
    expect(new Date(trip3.departureAt).getDate()).toBe(25);
  });
});
