import { driverActions } from '@/lib/journey-actions';
import type { ActiveTripView } from '@/types/active-trip';
const now = Date.parse('2026-10-25T10:00:00Z');
const view = {
  role: 'DRIVER',
  positionQuality: 'USABLE',
  gpsMaxAgeSeconds: 30,
  position: { latitude: 10, longitude: 106, sampledAt: new Date(now).toISOString() },
  milestones: [{ id: 'p', type: 'PICKUP' }],
  nextMilestoneId: 'p',
  allowedActions: ['BOARD'],
} as ActiveTripView;
it('uses server permission without inventing additional actions', () => {
  expect(driverActions(view, now)).toEqual(['BOARD']);
  expect(driverActions({ ...view, allowedActions: [] }, now)).toEqual([]);
  expect(driverActions({ ...view, nextMilestoneId: 'another' }, now)).toEqual([]);
});
it('disables a previously allowed operation when telemetry becomes stale', () => {
  expect(driverActions(view, now + 31000)).toEqual([]);
});

it('withholds completion while the server still lists an uncollected fare', () => {
  const finish = { ...view, allowedActions: ['COMPLETE'] } as ActiveTripView;
  const uncollectedBookings = [{ bookingId: 'booking', totalAmount: '9600' }] as NonNullable<
    ActiveTripView['uncollectedBookings']
  >;
  expect(driverActions({ ...finish, uncollectedBookings }, now)).toEqual([]);
  expect(driverActions({ ...finish, uncollectedBookings: [] }, now)).toEqual(['COMPLETE']);
});
