import { appointmentChangeLabel } from '@/lib/appointment-change';
test('compares current appointment against this booking accepted baseline', () => {
  expect(appointmentChangeLabel('2026-11-05T01:20:00Z', '2026-11-05T01:00:00Z')).toContain(
    'Muộn hơn 20 phút',
  );
  expect(appointmentChangeLabel('2026-11-05T00:45:00Z', '2026-11-05T01:00:00Z')).toContain(
    'Sớm hơn 15 phút',
  );
  expect(appointmentChangeLabel('2026-11-05T01:00:00Z', '2026-11-05T01:00:00Z')).toBeNull();
  expect(appointmentChangeLabel('2026-11-05T01:00:00Z', null)).toBeNull();
});
