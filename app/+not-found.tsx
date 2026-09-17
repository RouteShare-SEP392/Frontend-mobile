import { Link, Stack } from 'expo-router';
import { View, Text, TouchableOpacity } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Trang không tồn tại' }} />
      <View className="flex-1 items-center justify-center p-6 bg-white">
        <Text className="text-xl font-bold text-gray-800 mb-2">
          Không tìm thấy màn hình này!
        </Text>
        <Link href="/(tabs)" asChild>
          <TouchableOpacity className="mt-4 p-3 bg-emerald-500 rounded-lg">
            <Text className="text-white font-semibold">Về trang chủ RouteShare</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </>
  );
}
