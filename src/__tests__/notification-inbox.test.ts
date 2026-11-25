import { notificationBody, notificationSections } from '@/lib/notification-inbox';
import type { InboxItem } from '@/types/notification-inbox';

const item = (id: string, createdAt: string): InboxItem => ({
  id,
  createdAt,
  title: 'Đặt chỗ đã xác nhận',
  body: 'FPT → Thủ Đức',
  readAt: null,
  bookingId: 'booking',
  tripId: null,
});

it('uses Vietnam midnight and yesterday rather than the device day or trip departure', () => {
  const sections = notificationSections(
    [item('new', '2026-11-04T17:01:00Z'), item('previous', '2026-11-04T16:59:00Z')],
    new Date('2026-11-04T17:05:00Z'),
  );
  expect(sections.map((s) => s.title)).toEqual(['Hôm nay', 'Hôm qua']);
});

it('does not round persisted receipt amounts again', () => {
  expect(notificationBody('Đã thu: 15.749,99 đ.')).toBe('Đã thu: 15.749,99\u00a0đ.');
});

it('merges a day across cursor page boundaries without reordering notifications', () => {
  const sections = notificationSections(
    [
      item('first-page', '2026-11-04T18:00:00Z'),
      item('next-page', '2026-11-04T17:30:00Z'),
      item('older', '2026-11-03T12:00:00Z'),
    ],
    new Date('2026-11-05T05:00:00Z'),
  );
  expect(sections).toHaveLength(2);
  expect(sections[0].data.map((n) => n.id)).toEqual(['first-page', 'next-page']);
  expect(sections[1].title).toBe('03 Th11 2026');
});
