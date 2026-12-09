import { collapseHistoryRows, historyDayTitle, type MyTripEntry } from '@/lib/my-trip-list';

function driverEntry(
  id: string,
  status: string,
  templateId: string | null,
  departureAt: string,
): MyTripEntry {
  return {
    kind: 'published',
    id: `published-${id}`,
    departureAt,
    trip: { id, status, recurringTemplateId: templateId } as never,
  };
}

const NOW = Date.parse('2026-12-09T05:00:00Z'); // 12:00 in Vietnam

it('labels the two most recent days as Hôm nay and Hôm qua', () => {
  expect(historyDayTitle('2026-12-09', NOW)).toBe('Hôm nay');
  expect(historyDayTitle('2026-12-08', NOW)).toBe('Hôm qua');
  expect(historyDayTitle('2026-12-05', NOW)).not.toMatch(/Hôm/);
});

it('collapses consecutive cancelled occurrences of one recurring template', () => {
  const items = [
    driverEntry('a', 'CANCELLED', 'tpl', '2026-12-10T10:00:00Z'),
    driverEntry('b', 'CANCELLED', 'tpl', '2026-12-09T10:00:00Z'),
    driverEntry('c', 'CANCELLED', 'tpl', '2026-12-08T10:00:00Z'),
    driverEntry('d', 'COMPLETED', 'tpl', '2026-12-07T10:00:00Z'),
    driverEntry('e', 'CANCELLED', null, '2026-12-06T10:00:00Z'),
  ];
  const rows = collapseHistoryRows(items);
  expect(rows.map((row) => row.type)).toEqual(['recurring', 'entry', 'entry']);
  const group = rows[0];
  expect(group.type === 'recurring' && group.entries).toHaveLength(3);
});

it('keeps a single cancelled occurrence as a normal row', () => {
  const rows = collapseHistoryRows([driverEntry('a', 'CANCELLED', 'tpl', '2026-12-10T10:00:00Z')]);
  expect(rows).toEqual([expect.objectContaining({ type: 'entry' })]);
});
