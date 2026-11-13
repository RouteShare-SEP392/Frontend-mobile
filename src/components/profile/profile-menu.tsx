import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Icon as UiIcon } from '@/components/ui/icon';
import { UberGlyph, type UberGlyphName } from '@/components/ui/uber-glyph';
import { colors } from '@/theme/colors';

interface RowProps {
  Icon?: LucideIcon;
  glyph?: UberGlyphName;
  label: string;
  hint?: string;
  onPress: () => void;
  /** Visual tone for destructive/safety entries. */
  tone?: 'default' | 'danger';
  last?: boolean;
}

export function ProfileMenuRow({
  Icon,
  glyph,
  label,
  hint,
  onPress,
  tone = 'default',
  last,
}: RowProps) {
  const iconTone = tone === 'danger' ? 'danger' : 'primary';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={`flex-row items-center px-4 min-h-14 py-3 active:bg-canvas ${last ? '' : 'border-b border-border'}`}
    >
      <View
        className={`w-9 h-9 rounded-xl items-center justify-center ${
          tone === 'danger' ? 'bg-danger-soft' : 'bg-surface-muted'
        }`}
      >
        {glyph ? (
          <UberGlyph name={glyph} size={20} tone={iconTone} />
        ) : Icon ? (
          <UiIcon icon={Icon} size="md" tone={iconTone} />
        ) : null}
      </View>
      <View className="flex-1 ml-3">
        <Text className={`text-sm font-semibold ${tone === 'danger' ? 'text-danger' : 'text-ink'}`}>
          {label}
        </Text>
        {hint ? <Text className="text-xs text-muted mt-0.5">{hint}</Text> : null}
      </View>
      <UiIcon icon={ChevronRight} size="sm" tone="subtle" />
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
      <Text className="text-xs font-bold text-muted uppercase tracking-wider mb-2 px-1">
        {title}
      </Text>
      <View className="bg-surface rounded-2xl border border-border overflow-hidden">
        {children}
      </View>
    </View>
  );
}
