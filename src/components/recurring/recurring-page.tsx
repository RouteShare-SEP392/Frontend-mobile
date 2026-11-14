import { ChevronLeft } from 'lucide-react-native';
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
          className="h-11 w-11 items-center justify-center rounded-xl bg-brand-50 self-start"
          onPress={() => router.back()}
        >
          <ChevronLeft size={24} color="#16634b" />
        </Pressable>
        <Text className="font-bold text-lg flex-1">{title}</Text>
      </View>
      {children}
    </SafeAreaView>
  );
}
