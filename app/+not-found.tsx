import { UberGlyph } from '@/components/ui/uber-glyph';
import { Link, Stack } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Trang không tồn tại' }} />
      <View className="flex-1 items-center justify-center p-6 bg-surface">
        <Text className="text-xl font-bold text-ink mb-2">Không tìm thấy màn hình này!</Text>
        <Link href="/(tabs)" asChild>
          <Pressable
            className="mt-4 p-3 bg-brand-700 rounded-lg"
            accessibilityRole="button"
            accessibilityLabel="Về trang chủ RouteShare"
          >
            <UberGlyph name="home" size={24} tone="on-primary" />
          </Pressable>
        </Link>
      </View>
    </>
  );
}
