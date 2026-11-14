import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
export default function WalletDetailScreen() {
  const router = useRouter();
  return (
    <SafeAreaView className="flex-1 bg-canvas px-5">
      <Pressable
        accessibilityLabel="Quay lại"
        accessibilityRole="button"
        onPress={() => router.back()}
        className="h-11 w-11 items-center justify-center rounded-xl bg-brand-50 self-start"
      >
        <ChevronLeft size={24} color="#16634b" />
      </Pressable>
      <View className="bg-white rounded-2xl p-5 mt-4 gap-3">
        <Text className="text-lg font-bold text-ink">Ví</Text>
        <Text className="text-muted">
          Tính năng ví chưa khả dụng. Hiện chưa có dữ liệu số dư hoặc giao dịch để hiển thị.
        </Text>
      </View>
    </SafeAreaView>
  );
}
