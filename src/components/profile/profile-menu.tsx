import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { colors } from '@/theme/colors';

interface RowProps {
  Icon: LucideIcon;
  label: string;
  hint?: string;
  onPress: () => void;
  /** Visual tone for destructive/safety entries. */
  tone?: 'default' | 'danger';
  last?: boolean;
}

export function ProfileMenuRow({ Icon, label, hint, onPress, tone = 'default', last }: RowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={`flex-row items-center px-4 min-h-14 py-3 active:bg-canvas ${last ? '' : 'border-b border-gray-100'}`}
    >
      <Icon size={20} color={tone === 'danger' ? colors.danger : colors.primary} />
      <View className="flex-1 ml-3">
        <Text className="text-sm font-semibold text-ink">{label}</Text>
        {hint ? <Text className="text-xs text-muted mt-0.5">{hint}</Text> : null}
      </View>
      <ChevronRight size={18} color={colors.textSubtle} />
    </Pressable>
  );
}

/** A titled group of menu rows. */
export function ProfileMenuSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="mt-5">
      <Text className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 px-1">
        {title}
      </Text>
      <View className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {children}
      </View>
    </View>
  );
}
