import React from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { Bell } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { AssistantMark } from '@/components/assistant/assistant-mark';

interface Props {
  avatarUrl: string | null;
  initials: string;
  displayName: string;
  greeting: string;
  hasUnreadNotifications?: boolean;
  onPressAvatar: () => void;
  onPressNotification?: () => void;
  onPressAssistant?: () => void;
}

export const HomeHeader = React.memo(function HomeHeader({
  avatarUrl,
  initials,
  displayName,
  greeting,
  hasUnreadNotifications,
  onPressAvatar,
  onPressNotification,
  onPressAssistant,
}: Props) {
  return (
    <View className="flex-row items-center">
      <View className="flex-1">
        <Text className="text-primary-soft text-xs">{greeting}</Text>
        <Text className="text-on-primary text-xl font-bold mt-0.5" numberOfLines={1}>
          {displayName}
        </Text>
      </View>

      {onPressAssistant && (
        <Pressable
          onPress={onPressAssistant}
          className="w-11 h-11 items-center justify-center mr-2"
          accessibilityRole="button"
          accessibilityLabel="Mở trợ lý AI"
        >
          <AssistantMark />
        </Pressable>
      )}
      {onPressNotification && (
        <Pressable
          onPress={onPressNotification}
          className="w-11 h-11 rounded-full bg-primary-strong/60 border border-primary-border/30 items-center justify-center mr-3 relative active:bg-primary-strong"
          accessibilityRole="button"
          accessibilityLabel="Thông báo"
        >
          <View className="relative">
            <Icon icon={Bell} size="md" tone="on-primary" />
            {hasUnreadNotifications && (
              <View
                accessibilityLabel="Có thông báo chưa đọc"
                className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-danger border-[1.5px] border-primary-strong"
              />
            )}
          </View>
        </Pressable>
      )}

      <Pressable onPress={onPressAvatar} accessibilityRole="button" accessibilityLabel="Tài khoản">
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            className="w-11 h-11 rounded-full border-2 border-primary-border/40 bg-primary"
          />
        ) : (
          <View className="w-11 h-11 rounded-full bg-primary-soft border-2 border-primary-border/40 items-center justify-center">
            <Text className="text-primary font-bold text-sm">{initials}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
});
