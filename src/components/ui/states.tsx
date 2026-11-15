/**
 * Shared loading / error states. Same frame as `EmptyState` (primitives.tsx) so every
 * list and screen shows "đang tải → lỗi → trống" the same way.
 */
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { colors } from '@/theme/colors';
import { Button } from './button';
import { RouteLoadingGraphic } from './route-loading-graphic';
import { UberTileIcon, type UberTileName } from './uber-tile-icon';

interface LoadingStateProps {
  /** e.g. "Đang tìm các chuyến đi phù hợp..."; omit for a bare spinner. */
  message?: string;
  /** `inline` = small row inside a list footer or card; `block` = centered section. */
  variant?: 'block' | 'inline';
}

export function LoadingState({ message, variant = 'block' }: LoadingStateProps) {
  if (variant === 'inline') {
    return (
      <View className="flex-row items-center justify-center py-3" accessibilityRole="progressbar">
        <ActivityIndicator color={colors.primary} />
        {message ? <Text className="text-xs text-muted ml-2">{message}</Text> : null}
      </View>
    );
  }
  return (
    <View className="items-center justify-center py-12 px-6" accessibilityRole="progressbar">
      <RouteLoadingGraphic />
      {message ? <Text className="text-xs text-muted text-center mt-4">{message}</Text> : null}
    </View>
  );
}

interface ErrorStateProps {
  title?: string;
  /** Already-translated Vietnamese text — never pass a raw backend/network error here. */
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  /** Screen-reader label for the retry button when the visible label is generic. */
  retryAccessibilityLabel?: string;
  art?: UberTileName;
  /** `inline` = one tappable line inside a card or list; `block` = centered section. */
  variant?: 'block' | 'inline';
}

export function ErrorState({
  title = 'Đã có lỗi xảy ra',
  message,
  onRetry,
  retryLabel = 'Thử lại',
  retryAccessibilityLabel,
  art,
  variant = 'block',
}: ErrorStateProps) {
  if (variant === 'inline') {
    return (
      <View className="flex-row items-center justify-between py-2" accessibilityRole="alert">
        <Text className="flex-1 text-sm text-danger-strong mr-2">{message}</Text>
        {onRetry ? (
          <Button
            variant="ghost"
            size="sm"
            onPress={onRetry}
            accessibilityLabel={retryAccessibilityLabel}
          >
            {retryLabel}
          </Button>
        ) : null}
      </View>
    );
  }
  return (
    <View className="items-center py-10 px-6" accessibilityRole="alert">
      {art ? (
        <View className="w-28 h-28 rounded-3xl bg-surface-muted items-center justify-center mb-4">
          <UberTileIcon name={art} size={96} />
        </View>
      ) : null}
      <Text className="text-base font-bold text-ink text-center">{title}</Text>
      <Text className="text-sm text-muted text-center mt-1">{message}</Text>
      {onRetry ? (
        <Button onPress={onRetry} className="mt-4" accessibilityLabel={retryAccessibilityLabel}>
          {retryLabel}
        </Button>
      ) : null}
    </View>
  );
}
