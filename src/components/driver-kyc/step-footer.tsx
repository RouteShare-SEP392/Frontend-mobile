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
    <View className="px-5 pt-3 pb-4 bg-white border-t border-gray-100 flex-row">
      {secondaryLabel && onSecondary && (
        <TouchableOpacity
          onPress={onSecondary}
          disabled={loading}
          className="flex-1 bg-gray-100 py-3.5 rounded-xl items-center justify-center mr-3"
          accessibilityRole="button"
        >
          <Text className="text-ink font-semibold text-sm">{secondaryLabel}</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        onPress={onPrimary}
        disabled={isDisabled}
        className={`flex-[2] py-3.5 rounded-xl items-center justify-center ${
          isDisabled ? 'bg-brand-200' : 'bg-brand-700 active:bg-brand-900'
        }`}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
      >
        {loading ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text className="text-white font-bold text-sm">{primaryLabel}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
