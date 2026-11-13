import React, { type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

interface Props {
  title: string;
  subtitle?: string;
  /** Defaults to router.back() with a fallback to /(tabs) when history is empty. */
  onBack?: () => void;
  /** Optional trailing action(s), e.g. a refresh or "Trang chủ" button. */
  right?: ReactNode;
}

/** Standard stack-screen header: 44px back chevron, title and an optional trailing slot. */
export function ScreenHeader({ title, subtitle, onBack, right }: Props) {
  const router = useRouter();
  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (typeof router.canGoBack === 'function' && !router.canGoBack()) {
      router.replace('/(tabs)');
      return;
    }
    router.back();
  };

  return (
    <View className="flex-row items-center px-2 py-2 bg-surface border-b border-neutral-100">
      <Pressable
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
        className="w-11 h-11 items-center justify-center rounded-full active:bg-surface-muted"
      >
        <Icon icon={ChevronLeft} size="lg" tone="ink" />
      </Pressable>
      <View className="flex-1 ml-1">
        <Text className="text-lg font-bold text-ink" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-xs text-muted" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}
