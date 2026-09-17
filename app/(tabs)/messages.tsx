import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageSquare } from 'lucide-react-native';

export default function MessagesScreen() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-6 pt-6 pb-4 bg-white border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">
          Tin nhắn & Trao đổi
        </Text>
        <Text className="text-xs text-gray-500 mt-0.5">
          Trao đổi chi tiết điểm đón và thời gian với bạn cùng chuyến
        </Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-6">
        <View className="items-center justify-center py-20">
          <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-3">
            <MessageSquare size={28} color="#9ca3af" />
          </View>
          <Text className="text-sm font-semibold text-gray-700">
            Hộp thư trống
          </Text>
          <Text className="text-xs text-gray-400 mt-1 text-center max-w-[240px]">
            Khi bạn đặt chỗ hoặc nhận được yêu cầu chia sẻ chuyến đi, tin nhắn sẽ hiển thị tại đây.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
