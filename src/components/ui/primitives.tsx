/**
 * Shared RouteShare Design System UI primitives.
 * Uses semantic design tokens (`src/theme/tokens.js`), `<Icon>`, `<UberGlyph>`, and `<UberTileIcon>`.
 */
import React, { useState, type ReactNode } from 'react';
import { Image, Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Star, ChevronRight, Repeat2, type LucideIcon } from 'lucide-react-native';
import { colors, semanticColors } from '@/theme/colors';
import { Icon, type IconSize, type IconTone } from '@/components/ui/icon';
import { UberGlyph, type UberGlyphName } from '@/components/ui/uber-glyph';
import { UberTileIcon, type UberTileName } from '@/components/ui/uber-tile-icon';
import { CircleAlert, CircleCheck, CircleX, Clock, Info } from '@/components/ui/solid-icons';

export type BadgeTone =
  'brand' | 'neutral' | 'success' | 'warning' | 'caution' | 'danger' | 'info' | 'accent';

const TONE_BG: Record<BadgeTone, string> = {
  brand: 'bg-primary-soft',
  neutral: 'bg-neutral-100',
  success: 'bg-success-soft',
  warning: 'bg-warning-soft',
  caution: 'bg-expiring-soft',
  danger: 'bg-danger-soft',
  info: 'bg-info-soft',
  accent: 'bg-accent',
};
const TONE_TEXT: Record<BadgeTone, string> = {
  brand: 'text-primary',
  neutral: 'text-muted',
  success: 'text-success',
  warning: 'text-warning-strong',
  caution: 'text-expiring',
  danger: 'text-danger-strong',
  info: 'text-info-strong',
  accent: 'text-primary-strong',
};
const TONE_BORDER_COLOR: Record<BadgeTone, string> = {
  brand: colors.primary,
  neutral: colors.textMuted,
  success: colors.success,
  warning: colors.warningStrong,
  caution: semanticColors.expiring,
  danger: colors.dangerStrong,
  info: colors.info,
  accent: colors.primaryDeep,
};
/** Icon that tells the state at a glance, in the same colour as the label. */
const TONE_ICON: Record<BadgeTone, { icon: LucideIcon; tone: IconTone } | null> = {
  brand: { icon: CircleCheck, tone: 'primary' },
  neutral: null,
  success: { icon: CircleCheck, tone: 'success' },
  warning: { icon: Clock, tone: 'warning-strong' },
  caution: { icon: CircleAlert, tone: 'expiring' },
  danger: { icon: CircleX, tone: 'danger-strong' },
  info: { icon: Info, tone: 'info-strong' },
  accent: null,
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

/** Shared pill for recurring trips/passengers so every screen renders it identically. */
export function RecurringBadge({
  label = 'Định kỳ',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <View
      className={`flex-row items-center gap-1 self-start rounded-full bg-indigo-50 px-2 py-1 ${className}`}
    >
      <Repeat2 size={12} color={colors.recurring} />
      <Text className="text-xs font-semibold text-indigo-700">{label}</Text>
    </View>
  );
}

/** Consistent "Bạn là tài xế" / "Bạn là hành khách" label matching the Home card style. */
export function TripRoleLabel({
  isDriver,
  compact = false,
}: {
  isDriver: boolean;
  compact?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 6, flexShrink: 0 }}>
      <UberGlyph name={isDriver ? 'driver' : 'account'} size={compact ? 18 : 22} tone="muted" />
      <Text
        numberOfLines={1}
        style={{ color: colors.textMuted, fontSize: 12, fontWeight: '500', flexShrink: 0 }}
      >
        {isDriver ? 'Bạn là tài xế' : 'Bạn là hành khách'}
      </Text>
    </View>
  );
}

/**
 * Shared status pill used across the app (bookings, trips, documents, vehicles, recurring).
 * Supports `solid` (soft tone background + icon) and `outline` (surface background + tone border).
 */
export function Badge({
  label,
  tone = 'brand',
  variant = 'solid',
  icon = variant === 'solid',
}: {
  label: string;
  tone?: BadgeTone;
  variant?: 'solid' | 'outline';
  /** Show the tone icon (✓ / clock / ✕ / !). Defaults to true for solid badges. */
  icon?: boolean;
}) {
  const isOutline = variant === 'outline';
  const toneIcon = icon ? TONE_ICON[tone] : null;
  return (
    <View
      className={`flex-row items-center self-start px-2.5 ${
        isOutline ? 'rounded-md bg-surface py-0.5' : `rounded-full ${TONE_BG[tone]} py-1`
      }`}
      style={isOutline ? { borderWidth: 1, borderColor: TONE_BORDER_COLOR[tone] } : undefined}
    >
      {toneIcon ? <Icon icon={toneIcon.icon} size="xs" tone={toneIcon.tone} /> : null}
      {/* Android under-measures bold Vietnamese text and wraps the last word out of the pill
          ("Đã huỷ" → "Đã"); keep one line with the simple break strategy. */}
      <Text
        className={`text-xs font-semibold ${TONE_TEXT[tone]} ${toneIcon ? 'ml-1' : ''}`}
        numberOfLines={1}
        textBreakStrategy="simple"
      >
        {label}
      </Text>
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
  artSurface = true,
  artSize = 96,
  compact = false,
  title,
  body,
  action,
}: {
  /** Uber-style 3/4 render shown large above the message. */
  art: UberTileName;
  /** Wrap the illustration in a soft rounded tile; set false for transparent background. */
  artSurface?: boolean;
  /** Render size of the illustration in px. */
  artSize?: number;
  /** Tighter vertical spacing for bottom sheets. */
  compact?: boolean;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <View className={`items-center px-6 ${compact ? 'pt-0 pb-6' : 'py-12'}`}>
      <View
        className={`items-center justify-center ${compact ? 'mb-1' : 'mb-4'} ${
          artSurface ? 'w-28 h-28 rounded-3xl bg-surface-muted' : ''
        }`}
      >
        <UberTileIcon name={art} size={artSize} />
      </View>
      <Text className="text-base font-bold text-ink text-center">{title}</Text>
      <Text className="text-sm text-muted text-center mt-1">{body}</Text>
      {action ? <View className={compact ? 'mt-3' : 'mt-4'}>{action}</View> : null}
    </View>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
}

/**
 * Pill segmented control. Options are plain strings (value = label) or
 * `{ value, label, icon }` when the stored value differs from the Vietnamese label.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  className = '',
}: {
  options: readonly (T | SegmentedOption<T>)[];
  value: T;
  onChange: (value: T) => void;
  /** Group label read before each option, e.g. "Loại xe". */
  accessibilityLabel?: string;
  /** Layout-only classes (margins). */
  className?: string;
}) {
  const items = options.map((o) =>
    typeof o === 'string' ? { value: o, label: o as string, icon: undefined } : o,
  );
  return (
    <View className={`flex-row bg-neutral-100 rounded-xl p-1 ${className}`}>
      {items.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={
              accessibilityLabel ? `${accessibilityLabel}: ${option.label}` : option.label
            }
            className={`flex-1 flex-row min-h-[40px] items-center justify-center rounded-lg ${
              selected ? 'bg-surface' : ''
            }`}
          >
            {option.icon ? (
              <Icon icon={option.icon} size="sm" tone={selected ? 'primary' : 'muted'} />
            ) : null}
            <Text
              className={`text-sm ${option.icon ? 'ml-1.5' : ''} ${
                selected ? 'font-bold text-primary' : 'text-muted'
              }`}
              numberOfLines={1}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
