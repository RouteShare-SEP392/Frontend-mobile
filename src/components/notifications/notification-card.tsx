import { View, Text, Pressable } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Bell, CircleAlert, Clock3, CircleCheck } from '@/components/ui/solid-icons';
import { Icon as UiIcon } from '@/components/ui/icon';
import { notificationAccent, notificationTime } from '@/lib/notification-inbox';
import type { InboxItem } from '@/types/notification-inbox';
import { colors } from '@/theme/colors';

const icons = { bell: Bell, alert: CircleAlert, clock: Clock3, check: CircleCheck };
export function NotificationCard({
  item,
  onOpen,
}: {
  item: InboxItem;
  onOpen: (item: InboxItem) => void;
}) {
  const accent = notificationAccent(item.title),
    Icon = icons[accent.icon];
  return (
    <Pressable
      onPress={() => onOpen(item)}
      accessibilityRole="button"
      accessibilityLabel={`Mở thông báo ${item.title}`}
      className="bg-surface rounded-2xl mb-3 overflow-hidden"
      style={({ pressed }) => ({
        opacity: pressed ? 0.75 : 1,
        borderWidth: 1,
        borderColor: item.readAt ? colors.border : colors.primaryBorder,
      })}
    >
      {!item.readAt && (
        <View className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-primary" />
      )}
      <View className="flex-row p-4 gap-3">
        <View
          style={{ backgroundColor: accent.background }}
          className="w-10 h-10 rounded-full items-center justify-center"
        >
          <Icon size={20} color={accent.color} />
        </View>
        <View className="flex-1 gap-1.5">
          <View className="flex-row items-center gap-2">
            <Text className="text-xs text-muted flex-1">
              {item.bookingId ? 'Đặt chỗ' : 'Chuyến đi'} · {notificationTime(item.createdAt)}
            </Text>
            {!item.readAt && (
              <View accessibilityLabel="Chưa đọc" className="w-2 h-2 rounded-full bg-primary" />
            )}
          </View>
          <Text className="font-bold text-ink leading-5" numberOfLines={2}>
            {item.title}
          </Text>
          <Text className="text-muted leading-5" numberOfLines={2}>
            {item.body}
          </Text>
        </View>
        <UiIcon icon={ChevronRight} size="xs" tone="subtle" style={{ alignSelf: 'center' }} />
      </View>
    </Pressable>
  );
}
