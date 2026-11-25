import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Icon as UiIcon } from '@/components/ui/icon';
import { UberGlyph, type UberGlyphName } from '@/components/ui/uber-glyph';

interface RowProps {
  Icon?: LucideIcon;
  glyph?: UberGlyphName;
  label: string;
  onPress: () => void;
  /** Visual tone for destructive/safety entries. */
  tone?: 'default' | 'danger';
}

export function ProfileMenuRow({ Icon, glyph, label, onPress, tone = 'default' }: RowProps) {
  const iconTone = tone === 'danger' ? 'danger' : 'muted';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="min-h-14 flex-row items-center gap-3 rounded-xl py-2.5 active:bg-surface-muted"
    >
      <View className="w-7 shrink-0 items-center justify-center">
        {glyph ? (
          <UberGlyph name={glyph} size={20} tone={iconTone} />
        ) : Icon ? (
          <UiIcon icon={Icon} size="md" tone={iconTone} />
        ) : null}
      </View>
      <Text className="flex-1 text-[15px] font-medium text-ink">{label}</Text>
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
    <View className="mb-4">
      <Text accessibilityRole="header" className="mb-1 text-base font-bold text-ink">
        {title}
      </Text>
      {children}
    </View>
  );
}
