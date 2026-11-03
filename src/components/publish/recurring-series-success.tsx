import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CheckCircle2 } from 'lucide-react-native';

export function RecurringSeriesSuccess({ count, onReset }: { count: number; onReset: () => void }) {
  const router = useRouter();
  return (
    <SafeAreaView className="flex-1 bg-canvas items-center justify-center px-5">
      <View className="bg-white rounded-3xl p-6 items-center border border-gray-100 w-full max-w-sm">
        <CheckCircle2 size={36} color="#059669" />
        <Text accessibilityRole="header" className="text-xl font-bold text-ink text-center mt-3">
          Đã tạo chuỗi {count} chuyến
        </Text>
        <Text className="text-sm text-amber-900 bg-amber-50 rounded-xl p-3 mt-3">
          Bản mô phỏng: các chuyến này chưa được đăng thật, hành khách chưa thấy được.
        </Text>
        <TouchableOpacity
          onPress={() => {
            onReset();
            router.push('/recurring-trips');
          }}
          accessibilityRole="button"
          className="w-full min-h-12 rounded-2xl bg-brand-700 items-center justify-center mt-4"
        >
          <Text className="text-white font-bold">Xem chuỗi chuyến</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onReset}
          accessibilityRole="button"
          className="w-full min-h-11 items-center justify-center mt-2"
        >
          <Text className="text-ink font-semibold">Đăng thêm chuyến khác</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
