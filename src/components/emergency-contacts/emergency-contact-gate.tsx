import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';

/** Blocks publishing until the user has an Emergency Contact (BR-07). */
export function EmergencyContactGate() {
  const router = useRouter();
  return (
    <SafeAreaView className="flex-1 bg-canvas px-5 justify-center">
      <View className="bg-surface rounded-3xl p-6 border border-border items-center">
        <UberTileIcon name="shield" size={56} />
        <Text accessibilityRole="header" className="text-lg font-bold text-ink text-center mt-3">
          Cần thêm liên hệ khẩn cấp
        </Text>
        <Text className="text-sm text-muted text-center mt-2 mb-5">
          Bạn cần có ít nhất 1 liên hệ khẩn cấp trước khi đăng chuyến.
        </Text>
        <TouchableOpacity
          onPress={() =>
            router.push({ pathname: '/emergency-contacts', params: { required: '1' } })
          }
          accessibilityRole="button"
          className="w-full min-h-12 rounded-2xl bg-primary items-center justify-center"
        >
          <Text className="text-white font-bold">Thêm liên hệ</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
