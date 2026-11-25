import { View, Text, Pressable } from 'react-native';
import { NotificationIcon } from '@/components/ui/notification-icons';
import { notificationTime, notificationBody } from '@/lib/notification-inbox';
import type { InboxItem } from '@/types/notification-inbox';

export function NotificationCard({
  item,
  onOpen,
  previewUnread = false,
}: {
  item: InboxItem;
  previewUnread?: boolean;
  onOpen: (item: InboxItem) => void;
}) {
  const unread = previewUnread || !item.readAt;
  return (
    <Pressable
      onPress={() => onOpen(item)}
      accessibilityRole="button"
      accessibilityLabel={unread ? 'Chưa đọc. ' + item.title : item.title}
      className={
        'min-h-[112px] flex-row items-start px-4 py-5 ' +
        (unread ? 'bg-primary-soft' : 'bg-surface')
      }
      style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
    >
      <View className="mt-0.5 shrink-0" style={{ marginEnd: 14 }}>
        <NotificationIcon item={item} />
      </View>
      <View className="min-w-0 flex-1 gap-1.5">
        <View className="flex-row items-start justify-between gap-2">
          <Text
            className={
              'flex-1 text-base leading-[23px] text-ink ' + (unread ? 'font-bold' : 'font-medium')
            }
          >
            {item.title}
          </Text>
          <View className="shrink-0 items-end pt-1">
            <Text className="text-xs text-muted">{notificationTime(item.createdAt)}</Text>
          </View>
        </View>
        <Text className="text-sm leading-[22px] text-muted" numberOfLines={2}>
          {notificationBody(item.body)}
        </Text>
      </View>
    </Pressable>
  );
}
