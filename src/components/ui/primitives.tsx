/**
 * Shared RouteShare Design System UI primitives.
 * Uses semantic design tokens (`src/theme/tokens.js`), `<Icon>`, `<UberGlyph>`, and `<UberTileIcon>`.
 */
import React, { useState, type ReactNode } from 'react';
import { Image, Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Star, ChevronRight, type LucideIcon } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { Icon, type IconSize, type IconTone } from '@/components/ui/icon';
import { UberGlyph, type UberGlyphName } from '@/components/ui/uber-glyph';
import { UberTileIcon, type UberTileName } from '@/components/ui/uber-tile-icon';

export type BadgeTone = 'brand' | 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

const TONE_BG: Record<BadgeTone, string> = {
  brand: 'bg-primary-soft',
  neutral: 'bg-neutral-100',
  success: 'bg-success-soft',
  warning: 'bg-warning-soft',
  danger: 'bg-danger-soft',
  info: 'bg-info-soft',
  accent: 'bg-accent',
};
const TONE_TEXT: Record<BadgeTone, string> = {
  brand: 'text-primary',
  neutral: 'text-muted',
  success: 'text-success',
  warning: 'text-warning-strong',
  danger: 'text-danger-strong',
  info: 'text-info-strong',
  accent: 'text-primary-strong',
};

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  const bg = /(^|\s)bg-/.test(className) ? '' : 'bg-surface';
  const border = /(^|\s)border-(?!0)/.test(className) ? '' : 'border-neutral-100';
  const padding = /(^|\s)p[xytrbl]?-\d/.test(className) ? '' : 'p-4';
  return (
    <View className={`rounded-2xl border ${padding} ${bg} ${border} ${className}`}>{children}</View>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View className="flex-row items-center justify-between mt-5 mb-2 px-1">
      <Text className="text-base font-bold text-ink">{title}</Text>
      {action}
    </View>
  );
}

export function Badge({ label, tone = 'brand' }: { label: string; tone?: BadgeTone }) {
  return (
    <View className={`self-start px-2 py-0.5 rounded-full ${TONE_BG[tone]}`}>
      <Text className={`text-xs font-semibold ${TONE_TEXT[tone]}`}>{label}</Text>
    </View>
  );
}

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Uber-style solid glyph shown on the leading side. */
  glyph?: UberGlyphName;
  /** Optional Lucide icon fallback when a specific glyph does not exist. */
  icon?: LucideIcon;
  iconTone?: IconTone;
  right?: ReactNode;
  onPress?: () => void;
  danger?: boolean;
  disabled?: boolean;
}

export function ListRow({
  title,
  subtitle,
  glyph,
  icon,
  iconTone,
  right,
  onPress,
  danger,
  disabled,
}: ListRowProps) {
  const resolvedTone: IconTone = danger ? 'danger' : (iconTone ?? 'ink');
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress || disabled}
      accessibilityRole={onPress ? 'button' : undefined}
      className={`flex-row items-center py-3 min-h-[52px] ${disabled ? 'opacity-50' : ''}`}
    >
      {glyph ? (
        <View className="w-6 mr-4 items-center">
          <UberGlyph name={glyph} size={22} tone={resolvedTone} />
        </View>
      ) : icon ? (
        <View className="w-6 mr-4 items-center">
          <Icon icon={icon} size="md" tone={resolvedTone} />
        </View>
      ) : null}
      <View className="flex-1">
        <Text className={`text-[15px] font-medium ${danger ? 'text-danger-strong' : 'text-ink'}`}>
          {title}
        </Text>
        {subtitle ? <Text className="text-xs text-muted mt-0.5">{subtitle}</Text> : null}
      </View>
      {right ?? (onPress ? <Icon icon={ChevronRight} size="md" tone="subtle" /> : null)}
    </Pressable>
  );
}

export function Radio({ on }: { on: boolean }) {
  return (
    <View
      className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
        on ? 'border-primary' : 'border-neutral-300'
      }`}
    >
      {on ? <View className="w-2.5 h-2.5 rounded-full bg-primary" /> : null}
    </View>
  );
}

export function Divider() {
  return <View className="h-px bg-neutral-100 my-1" />;
}

export function Field({
  label,
  error,
  ...input
}: TextInputProps & { label: string; error?: string }) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-ink mb-1.5">{label}</Text>
      <TextInput
        placeholderTextColor={colors.textSubtle}
        className={`min-h-[48px] rounded-xl border px-4 text-[15px] text-ink bg-surface ${
          error ? 'border-danger' : 'border-neutral-200'
        } ${input.multiline ? 'py-3 min-h-[96px]' : ''}`}
        {...input}
      />
      {error ? <Text className="text-xs text-danger-strong mt-1">{error}</Text> : null}
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={`px-4 min-h-[40px] justify-center rounded-full mr-2 mb-2 border ${
        selected ? 'bg-primary border-primary' : 'bg-surface border-neutral-200'
      }`}
    >
      <Text className={`text-sm font-medium ${selected ? 'text-on-primary' : 'text-ink'}`}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Avatar({
  name,
  uri,
  size = 44,
}: {
  name: string;
  uri?: string | null;
  size?: number;
}) {
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((part) => part[0] ?? '')
      .join('')
      .toUpperCase() || 'RS';

  const showImage = Boolean(uri && failedUri !== uri);

  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2 }}
      className="bg-primary-soft items-center justify-center overflow-hidden"
    >
      {showImage && uri ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size }}
          resizeMode="cover"
          onError={() => setFailedUri(uri)}
        />
      ) : (
        <Text className="text-primary font-bold" style={{ fontSize: size * 0.36 }}>
          {initials}
        </Text>
      )}
    </View>
  );
}

export function Stars({
  value,
  size = 'sm',
  onChange,
}: {
  value: number;
  size?: IconSize;
  onChange?: (value: number) => void;
}) {
  return (
    <View className="flex-row">
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          disabled={!onChange}
          onPress={() => onChange?.(n)}
          accessibilityRole={onChange ? 'button' : undefined}
          accessibilityLabel={`${n} sao`}
          className={onChange ? 'p-1.5' : 'mr-0.5'}
        >
          <Icon icon={Star} size={size} tone="star" filled={n <= Math.round(value)} />
        </Pressable>
      ))}
    </View>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center py-3">
      <Text className="text-lg font-bold text-ink">{value}</Text>
      <Text className="text-xs text-muted mt-0.5">{label}</Text>
    </View>
  );
}

export function KeyValue({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View className="flex-row justify-between py-1.5">
      <Text className={`text-sm ${strong ? 'font-bold text-ink' : 'text-muted'}`}>{label}</Text>
      <Text className={`text-sm ${strong ? 'font-bold text-ink' : 'text-ink font-medium'}`}>
        {value}
      </Text>
    </View>
  );
}

export function EmptyState({
  art,
  title,
  body,
  action,
}: {
  /** Uber-style 3/4 render shown large above the message. */
  art: UberTileName;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <View className="items-center py-12 px-6">
      <View className="w-28 h-28 rounded-3xl bg-surface-muted items-center justify-center mb-4">
        <UberTileIcon name={art} size={96} />
      </View>
      <Text className="text-base font-bold text-ink text-center">{title}</Text>
      <Text className="text-sm text-muted text-center mt-1">{body}</Text>
      {action ? <View className="mt-4">{action}</View> : null}
    </View>
  );
}

export function Segmented({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View className="flex-row bg-neutral-100 rounded-xl p-1">
      {options.map((option) => (
        <Pressable
          key={option}
          onPress={() => onChange(option)}
          accessibilityRole="tab"
          accessibilityState={{ selected: option === value }}
          className={`flex-1 min-h-[40px] items-center justify-center rounded-lg ${
            option === value ? 'bg-surface' : ''
          }`}
        >
          <Text
            className={`text-sm ${option === value ? 'font-bold text-primary' : 'text-muted'}`}
            numberOfLines={1}
          >
            {option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
