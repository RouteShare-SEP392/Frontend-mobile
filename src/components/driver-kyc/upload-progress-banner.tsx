import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { colors } from '@/theme/colors';

export function UploadProgressBanner({ message }: { message?: string | null }) {
  return (
    <View className="bg-primary px-4 py-2 flex-row items-center justify-center">
      <ActivityIndicator size="small" color={colors.onPrimary} />
      <Text className="text-on-primary text-xs font-semibold ml-2">
        {message || 'Đang tải ảnh lên an toàn...'}
      </Text>
    </View>
  );
}
