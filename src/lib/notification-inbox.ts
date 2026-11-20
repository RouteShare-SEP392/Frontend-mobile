import { formatVietnamDisplayDate } from '@/lib/trip-calendar';
import { formatVnd } from '@/lib/cost-estimate';
import type { InboxItem } from '@/types/notification-inbox';
import { colors, semanticColors } from '@/theme/colors';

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
  return formatVietnamDisplayDate(value) || 'Không rõ ngày';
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
    return {
      icon: 'alert' as const,
      color: semanticColors['danger-strong'],
      background: semanticColors['danger-soft'],
    };
  if (/sắp|hết hạn|thay đổi/i.test(title))
    return {
      icon: 'clock' as const,
      color: semanticColors['warning-strong'],
      background: semanticColors['warning-soft'],
    };
  if (/xác nhận|thành công|hoàn tất|kết thúc/i.test(title))
    return {
      icon: 'check' as const,
      color: colors.primary,
      background: colors.primarySoft,
    };
  return {
    icon: 'bell' as const,
    color: colors.textMuted,
    background: colors.surfaceMuted,
  };
}

/** Format VND tokens in persisted notification text from older servers. */
export function notificationBody(body: string): string {
  return body.replace(
    /(?<![\p{L}\p{N}.,])(-?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?)[\t \u00a0]*[đ₫](?![\p{L}\p{N}/])/gu,
    (token, amount: string) => {
      const value = Number(amount.replace(/\./g, '').replace(',', '.'));
      return Number.isFinite(value) ? formatVnd(value).replace(/ đ$/, '\u00a0đ') : token;
    },
  );
}
