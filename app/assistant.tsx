import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, ArrowUpRight, History, Search } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AssistantMark } from '@/components/assistant/assistant-mark';
import { Icon } from '@/components/ui/icon';

export default function AssistantScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <View className="flex-row items-center gap-3 border-b border-border px-4 py-2">
        <Pressable
          onPress={() => router.back()}
          className="min-h-11 min-w-11 items-center justify-center rounded-full bg-surface-muted"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <Icon icon={ArrowLeft} />
        </Pressable>
        <AssistantMark />
        <Text accessibilityRole="header" className="flex-1 text-lg font-bold text-ink">
          Trợ lý AI
        </Text>
      </View>
      <ScrollView contentContainerClassName="gap-5 px-5 py-8">
        <View className="items-start gap-3">
          <AssistantMark size={64} motion="entrance" />
          <Text accessibilityRole="header" className="text-2xl font-bold text-ink">
            Bạn muốn đi đâu?
          </Text>
          <Text className="text-base text-muted">
            Chat chưa khả dụng. Bạn có thể tìm chuyến hoặc xem lịch sử ngay trong RouteShare.
          </Text>
        </View>
        <View className="gap-3">
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/search')}
            className="min-h-12 flex-row items-center gap-3 rounded-2xl bg-primary-soft px-4 py-3 active:opacity-80"
          >
            <Icon icon={Search} tone="primary" />
            <Text className="flex-1 font-semibold text-primary">Tìm chuyến</Text>
            <Icon icon={ArrowUpRight} tone="primary" size="sm" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/trip-history')}
            className="min-h-12 flex-row items-center gap-3 rounded-2xl border border-border px-4 py-3 active:bg-surface-muted"
          >
            <Icon icon={History} />
            <Text className="flex-1 font-semibold text-ink">Xem lịch sử</Text>
            <Icon icon={ArrowUpRight} tone="subtle" size="sm" />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
