import { View, Text, Pressable } from 'react-native';
import { notificationTime } from '@/lib/notification-inbox';
import type { InboxItem } from '@/types/notification-inbox';

export function NotificationCard({
  item,
  onOpen,
}: {
  item: InboxItem;
  onOpen: (item: InboxItem) => void;
}) {
  const unread = !item.readAt;
  return (
    <Pressable
      onPress={() => onOpen(item)}
      accessibilityRole="button"
      accessibilityLabel={`Mở thông báo ${item.title}`}
      className={`px-4 py-4 mb-0.5 gap-1 ${unread ? 'bg-primary-soft' : 'bg-surface'}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
    >
      <View className="flex-row items-start justify-between gap-3">
        <Text
          className={`flex-1 text-[15px] leading-5 ${unread ? 'font-bold text-ink' : 'font-semibold text-ink'}`}
          numberOfLines={2}
        >
          {item.title}
        </Text>
        <Text className="text-xs text-muted pt-0.5">{notificationTime(item.createdAt)}</Text>
      </View>
      <Text className="text-xs font-medium text-subtle">
        {item.bookingId ? 'Đặt chỗ' : 'Chuyến đi'}
      </Text>
      <Text className="text-[13px] text-muted leading-[18px]" numberOfLines={2}>
        {item.body}
      </Text>
    </Pressable>
  );
}
