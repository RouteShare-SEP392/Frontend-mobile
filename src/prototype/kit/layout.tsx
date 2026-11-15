/** Screen scaffolding for the dev-only prototype: header, mock banner, sticky footer, modal frame. */
import React, { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, FlaskConical, X } from 'lucide-react-native';
import { IconButton } from '@/components/ui/icon-button';
import { Icon } from '@/components/ui/icon';

export function MockBanner() {
  return (
    <View className="flex-row items-center bg-warning-soft px-4 py-1.5">
      <Icon icon={FlaskConical} size="xs" tone="warning" />
      <Text className="text-[11px] text-warning-strong ml-1.5 font-medium">
        Dữ liệu minh họa · Prototype, không gọi máy chủ
      </Text>
    </View>
  );
}

interface ProtoScreenProps {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** false for full-bleed layouts (maps) that manage their own scrolling. */
  scroll?: boolean;
  /** Hide the header (onboarding, splash-like screens). */
  bare?: boolean;
  /** Tab-root screen: header without a back button (the tab bar handles navigation). */
  root?: boolean;
  background?: string;
}

export function ProtoScreen({
  title,
  subtitle,
  right,
  children,
  footer,
  scroll = true,
  bare,
  root,
  background = 'bg-canvas',
}: ProtoScreenProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const body = scroll ? (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View className="flex-1">{children}</View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className={`flex-1 ${background}`}
      style={{ paddingTop: insets.top }}
    >
      <MockBanner />
      {bare ? null : (
        <View className="flex-row items-center px-2 py-2 bg-surface border-b border-neutral-100">
          {root ? null : (
            <IconButton
              icon={ChevronLeft}
              accessibilityLabel="Quay lại"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/prototype'))}
              tone="ink"
            />
          )}
          <View className={`flex-1 ${root ? 'ml-2 min-h-[44px] justify-center' : 'ml-1'}`}>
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
      )}
      {body}
      {footer ? (
        <View
          className="bg-surface border-t border-neutral-100 px-4 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

/**
 * Renders a modal/bottom-sheet screen over a dimmed backdrop so dialogs from
 * the screen list (Phần B, type Modal) can be reviewed on their own.
 */
export function ModalFrame({
  title,
  children,
  position = 'bottom',
}: {
  title: string;
  children: ReactNode;
  position?: 'bottom' | 'center';
}) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const close = () => (router.canGoBack() ? router.back() : router.replace('/prototype'));
  return (
    <View className="flex-1 bg-ink/50" style={{ paddingTop: insets.top }}>
      <MockBanner />
      <Pressable className="flex-1" onPress={close} accessibilityLabel="Đóng" />
      <View
        className={`bg-surface px-5 pt-4 ${
          position === 'bottom' ? 'rounded-t-3xl' : 'mx-5 rounded-3xl mb-auto'
        }`}
        style={{ paddingBottom: Math.max(insets.bottom, 20) }}
      >
        {position === 'bottom' ? (
          <View className="self-center w-10 h-1 rounded-full bg-neutral-200 mb-3" />
        ) : null}
        <View className="flex-row items-center mb-3">
          <Text className="flex-1 text-lg font-bold text-ink">{title}</Text>
          <IconButton
            icon={X}
            accessibilityLabel="Đóng"
            onPress={close}
            tone="muted"
            className="-mr-2"
          />
        </View>
        {children}
      </View>
      {position === 'center' ? <Pressable className="flex-1" onPress={close} /> : null}
    </View>
  );
}
