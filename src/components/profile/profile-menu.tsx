import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Icon as UiIcon, type IconTone } from '@/components/ui/icon';
import { UberGlyph, type UberGlyphName } from '@/components/ui/uber-glyph';
import { UberTileIcon, type UberTileName } from '@/components/ui/uber-tile-icon';

/** Icon colour per row, so the list is not a wall of the same green. */
export type MenuColor = 'green' | 'blue' | 'amber' | 'violet' | 'orange' | 'red';

const MENU_COLORS: Record<MenuColor, IconTone> = {
  green: 'primary',
  blue: 'info',
  amber: 'star',
  violet: 'service-violet',
  orange: 'warning',
  red: 'danger',
};

interface RowProps {
  Icon?: LucideIcon;
  glyph?: UberGlyphName;
  tile?: UberTileName;
  label: string;
  hint?: string;
  onPress: () => void;
  /** Visual tone for destructive/safety entries. */
  tone?: 'default' | 'danger';
  /** Icon colour; defaults to red for danger rows, green otherwise. */
  color?: MenuColor;
  last?: boolean;
}

export function ProfileMenuRow({
  Icon,
  glyph,
  tile,
  label,
  hint,
  onPress,
  tone = 'default',
  color = tone === 'danger' ? 'red' : 'green',
  last,
}: RowProps) {
  const iconTone = MENU_COLORS[color];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={`flex-row items-center px-4 min-h-14 py-3 active:bg-canvas ${last ? '' : 'border-b border-border'}`}
    >
      <View className="w-9 h-9 items-center justify-center">
        {tile ? (
          <UberTileIcon name={tile} size={34} fit />
        ) : glyph ? (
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
