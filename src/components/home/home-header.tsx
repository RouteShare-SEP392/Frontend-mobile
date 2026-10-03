import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { Bell } from 'lucide-react-native';

interface Props {
  avatarUrl: string | null;
  initials: string;
  displayName: string;
  greeting: string;
  onPressAvatar: () => void;
  onPressNotification?: () => void;
}

export const HomeHeader = React.memo(function HomeHeader({
  avatarUrl,
  initials,
  displayName,
  greeting,
  onPressAvatar,
  onPressNotification,
}: Props) {
  return (
    <View className="flex-row items-center">
      <View className="flex-1">
        <Text className="text-brand-50 text-xs">{greeting}</Text>
        <Text className="text-white text-xl font-bold mt-0.5" numberOfLines={1}>
          {displayName} 👋
        </Text>
      </View>

      {onPressNotification && (
        <TouchableOpacity
          onPress={onPressNotification}
          className="w-11 h-11 rounded-full bg-brand-800/60 border border-brand-500/40 items-center justify-center mr-3 relative"
          accessibilityRole="button"
          accessibilityLabel="Bắn thông báo thử nghiệm"
        >
          <Bell size={20} color="#FFFFFF" />
          <View className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-emerald-400" />
        </TouchableOpacity>
      )}

      <TouchableOpacity
        onPress={onPressAvatar}
        accessibilityRole="button"
        accessibilityLabel="Tài khoản"
      >
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            className="w-11 h-11 rounded-full border-2 border-brand-200/40 bg-brand-700"
          />
        ) : (
          <View className="w-11 h-11 rounded-full bg-brand-700 border-2 border-brand-200/40 items-center justify-center">
            <Text className="text-white font-bold text-sm">{initials}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
});
