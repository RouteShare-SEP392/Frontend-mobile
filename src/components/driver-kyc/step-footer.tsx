import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { colors } from '@/theme/colors';

interface Props {
  primaryLabel: string;
  onPrimary: () => void;
  loading?: boolean;
  disabled?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

/** Sticky bottom actions shared by every onboarding step. */
export function StepFooter({
  primaryLabel,
  onPrimary,
  loading,
  disabled,
  secondaryLabel,
  onSecondary,
}: Props) {
  const isDisabled = disabled || loading;

  return (
    <View className="px-5 pt-3 pb-4 bg-surface border-t border-border flex-row">
      {secondaryLabel && onSecondary && (
        <TouchableOpacity
          onPress={onSecondary}
          disabled={loading}
          className="flex-1 bg-surface-muted py-3.5 rounded-xl items-center justify-center mr-3"
          accessibilityRole="button"
        >
          <Text className="text-ink font-semibold text-sm">{secondaryLabel}</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        onPress={onPrimary}
        disabled={isDisabled}
        className={`flex-[2] py-3.5 rounded-xl items-center justify-center ${
          isDisabled ? 'bg-border-strong' : 'bg-primary active:opacity-85'
        }`}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
      >
        {loading ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text className="text-white font-bold text-sm">{primaryLabel}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
