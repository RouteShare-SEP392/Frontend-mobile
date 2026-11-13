import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function BookingStatusRedirect() {
  const router = useRouter();
  return (
    <SafeAreaView className="flex-1 bg-canvas items-center justify-center px-6">
      <View className="bg-surface rounded-3xl p-6 w-full border border-border">
        <Text className="text-xl font-bold text-ink">Đặt chỗ trên chuyến phù hợp</Text>
        <Text className="text-muted mt-2">
          Vui lòng tìm chuyến và xem giá theo điểm đón, điểm trả trước khi gửi yêu cầu.
        </Text>
        <TouchableOpacity
          onPress={() => router.replace('/search')}
          className="min-h-12 bg-primary rounded-2xl items-center justify-center mt-5"
          accessibilityRole="button"
          accessibilityLabel="Tìm chuyến"
        >
          <Text className="text-white font-bold">Tìm chuyến</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
