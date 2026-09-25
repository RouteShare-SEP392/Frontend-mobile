import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';

interface Props {
  avatarUrl: string | null;
  initials: string;
  displayName: string;
  greeting: string;
  onPressAvatar: () => void;
}

export const HomeHeader = React.memo(function HomeHeader({
  avatarUrl,
  initials,
  displayName,
  greeting,
  onPressAvatar,
}: Props) {
  return (
    <View className="flex-row items-center">
      <View className="flex-1">
        <Text className="text-emerald-100 text-xs">{greeting}</Text>
        <Text className="text-white text-xl font-bold mt-0.5" numberOfLines={1}>
          {displayName} 👋
        </Text>
      </View>
      <TouchableOpacity
        onPress={onPressAvatar}
        accessibilityRole="button"
        accessibilityLabel="Tài khoản"
      >
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            className="w-11 h-11 rounded-full border-2 border-emerald-300/40 bg-emerald-600"
          />
        ) : (
          <View className="w-11 h-11 rounded-full bg-emerald-600 border-2 border-emerald-300/40 items-center justify-center">
            <Text className="text-white font-bold text-sm">{initials}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
});
