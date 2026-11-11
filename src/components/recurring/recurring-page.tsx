import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
export function RecurringPage({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <View className="flex-row items-center px-4 py-2 gap-4">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          className="min-h-11 min-w-11 justify-center"
          onPress={() => router.back()}
        >
          <Text className="text-brand-700">Quay lại</Text>
        </Pressable>
        <Text className="font-bold text-lg flex-1">{title}</Text>
      </View>
      {children}
    </SafeAreaView>
  );
}
