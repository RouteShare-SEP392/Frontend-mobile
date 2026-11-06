import type { InboxItem } from '@/types/notification-inbox';

function vietnamDay(value: string | Date): string {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? new Date(time + 7 * 3600000).toISOString().slice(0, 10) : '';
}
export function notificationTime(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '--:--';
  return date.toLocaleTimeString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
  });
}
export function notificationDate(value: string): string {
  const key = vietnamDay(value);
  return key ? key.split('-').reverse().join('/') : 'Không rõ ngày';
}
export function notificationSections(items: InboxItem[], now = new Date()) {
  const today = vietnamDay(now),
    yesterday = vietnamDay(new Date(now.getTime() - 86400000));
  const groups = new Map<string, { key: string; title: string; data: InboxItem[] }>();
  for (const item of items) {
    const key = vietnamDay(item.createdAt);
    if (!groups.has(key))
      groups.set(key, {
        key,
        title:
          key && key === today
            ? 'Hôm nay'
            : key && key === yesterday
              ? 'Hôm qua'
              : notificationDate(item.createdAt),
        data: [],
      });
    groups.get(key)!.data.push(item);
  }
  return [...groups.values()];
}
export function notificationAccent(title: string) {
  if (/hủy|từ chối|không khởi hành|tạm khóa/i.test(title))
    return { icon: 'alert' as const, color: '#DC2626', background: '#FEF2F2' };
  if (/sắp|hết hạn|thay đổi/i.test(title))
    return { icon: 'clock' as const, color: '#B45309', background: '#FFFBEB' };
  if (/xác nhận|thành công|hoàn tất|kết thúc/i.test(title))
    return { icon: 'check' as const, color: '#1E614D', background: '#EAF4EF' };
  return { icon: 'bell' as const, color: '#475569', background: '#F1F5F9' };
}
