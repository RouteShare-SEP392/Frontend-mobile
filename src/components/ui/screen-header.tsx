import React, { type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

interface Props {
  title: string;
  centered?: boolean;
  subtitle?: string;
  /** Defaults to router.back() with a fallback to /(tabs) when history is empty. */
  onBack?: () => void;
  /** Optional trailing action(s), e.g. a refresh or call `<IconButton>`. */
  right?: ReactNode;
  /** Shown before the title, e.g. `<Avatar size={40} />` on chat. */
  leading?: ReactNode;
  /** Makes the avatar + title area tappable (e.g. chat header → booking detail). */
  onPressTitle?: () => void;
  /** Label for `onPressTitle`; defaults to the title. */
  titleAccessibilityLabel?: string;
  /** `plain` drops the white bar + divider so the header sits on the screen background. */
  variant?: 'default' | 'plain';
}

/** Standard stack-screen header: 44px back chevron, optional leading, title and trailing slot. */
export function ScreenHeader({
  title,
  centered = false,
  subtitle,
  onBack,
  right,
  leading,
  onPressTitle,
  titleAccessibilityLabel,
  variant = 'default',
}: Props) {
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

  const titleBlock = (
    <>
      {leading ? <View className="mr-2">{leading}</View> : null}
      <View className="flex-1">
        <Text
          className={`${leading ? 'text-[15px]' : 'text-lg'} font-bold text-ink ${centered ? 'text-center' : ''}`}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-xs text-muted" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </>
  );

  return (
    <View
      className={`flex-row items-center px-2 py-2 ${
        variant === 'default' ? 'bg-surface border-b border-neutral-100' : ''
      }`}
    >
      <Pressable
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
        className="w-11 h-11 items-center justify-center rounded-full active:bg-surface-muted"
      >
        <Icon icon={ChevronLeft} size="lg" tone="ink" />
      </Pressable>
      {onPressTitle ? (
        <Pressable
          onPress={onPressTitle}
          className="flex-1 flex-row items-center ml-1 min-h-11"
          accessibilityRole="button"
          accessibilityLabel={titleAccessibilityLabel ?? title}
        >
          {titleBlock}
        </Pressable>
      ) : (
        <View
          className={
            centered ? 'flex-1 flex-row items-center' : 'flex-1 flex-row items-center ml-1'
          }
        >
          {titleBlock}
        </View>
      )}
      {right ? (
        <View className={centered ? undefined : 'ml-2'}>{right}</View>
      ) : centered ? (
        <View className="w-11" />
      ) : null}
    </View>
  );
}
