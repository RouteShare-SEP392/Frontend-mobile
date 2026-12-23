import { pickupReadiness } from '@/lib/walking';
it('warns only with measured access and keeps the pickup deadline independent', () => {
  const at = '2030-01-01T00:00:00Z';
  const now = Date.parse(at) - 60000;
  const walk = { meters: 80, seconds: 60 };
  expect(pickupReadiness(at, now, null).lateMinutes).toBe(0);
  expect(pickupReadiness(at, now, walk).lateMinutes).toBe(0);
  expect(pickupReadiness(at, now + 1, walk).lateMinutes).toBe(1);
  expect(pickupReadiness(at, now + 60000, null).expired).toBe(true);
});
