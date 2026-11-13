/**
 * UI primitives for the dev-only screen prototype (src/prototype).
 * Visual reference: Mobbin patterns noted in RouteShare_Screen_List.md.
 * Never import these into runtime product screens.
 */
import React, { type ReactNode } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Star, ChevronRight, type LucideIcon } from 'lucide-react-native';
import { colors } from '@/theme/colors';

type Tone = 'brand' | 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

const TONE_BG: Record<Tone, string> = {
  brand: 'bg-brand-50',
  neutral: 'bg-gray-100',
  success: 'bg-green-50',
  warning: 'bg-amber-50',
  danger: 'bg-red-50',
  info: 'bg-blue-50',
  accent: 'bg-accent',
};
const TONE_TEXT: Record<Tone, string> = {
  brand: 'text-brand-700',
  neutral: 'text-muted',
  success: 'text-green-700',
  warning: 'text-amber-700',
  danger: 'text-red-600',
  info: 'text-blue-700',
  accent: 'text-brand-900',
};

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <View className={`bg-white rounded-2xl border border-gray-100 p-4 ${className}`}>
      {children}
    </View>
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

export function Badge({ label, tone = 'brand' }: { label: string; tone?: Tone }) {
  return (
    <View className={`self-start px-2 py-0.5 rounded-full ${TONE_BG[tone]}`}>
      <Text className={`text-xs font-semibold ${TONE_TEXT[tone]}`}>{label}</Text>
    </View>
  );
}

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  Icon?: LucideIcon;
  disabled?: boolean;
  className?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  Icon,
  disabled,
  className = '',
}: ButtonProps) {
  const styles = {
    primary: { box: 'bg-brand-700', text: 'text-white', icon: colors.white },
    secondary: { box: 'bg-brand-50', text: 'text-brand-700', icon: colors.primary },
    ghost: { box: 'bg-white border border-gray-200', text: 'text-ink', icon: colors.text },
    danger: { box: 'bg-red-500', text: 'text-white', icon: colors.white },
  }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={`min-h-[48px] rounded-xl flex-row items-center justify-center px-4 ${styles.box} ${
        disabled ? 'opacity-40' : ''
      } ${className}`}
    >
      {Icon ? <Icon size={18} color={styles.icon} /> : null}
      <Text className={`font-semibold text-[15px] ${Icon ? 'ml-2' : ''} ${styles.text}`}>
        {label}
      </Text>
    </Pressable>
  );
}

interface ListRowProps {
  title: string;
  subtitle?: string;
  Icon?: LucideIcon;
  iconTone?: string;
  right?: ReactNode;
  onPress?: () => void;
  danger?: boolean;
}

export function ListRow({ title, subtitle, Icon, iconTone, right, onPress, danger }: ListRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      className="flex-row items-center py-3 min-h-[52px]"
    >
      {Icon ? (
        <View className="w-10 h-10 rounded-xl bg-brand-50 items-center justify-center mr-3">
          <Icon size={20} color={danger ? colors.danger : (iconTone ?? colors.primary)} />
        </View>
      ) : null}
      <View className="flex-1">
        <Text className={`text-[15px] font-medium ${danger ? 'text-red-600' : 'text-ink'}`}>
          {title}
        </Text>
        {subtitle ? <Text className="text-xs text-muted mt-0.5">{subtitle}</Text> : null}
      </View>
      {right ?? (onPress ? <ChevronRight size={18} color={colors.textSubtle} /> : null)}
    </Pressable>
  );
}

export function Radio({ on }: { on: boolean }) {
  return (
    <View
      className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
        on ? 'border-brand-700' : 'border-gray-300'
      }`}
    >
      {on ? <View className="w-2.5 h-2.5 rounded-full bg-brand-700" /> : null}
    </View>
  );
}

export function Divider() {
  return <View className="h-px bg-gray-100 my-1" />;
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
        className={`min-h-[48px] rounded-xl border px-4 text-[15px] text-ink bg-white ${
          error ? 'border-red-400' : 'border-gray-200'
        } ${input.multiline ? 'py-3 min-h-[96px]' : ''}`}
        {...input}
      />
      {error ? <Text className="text-xs text-red-600 mt-1">{error}</Text> : null}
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
        selected ? 'bg-brand-700 border-brand-700' : 'bg-white border-gray-200'
      }`}
    >
      <Text className={`text-sm font-medium ${selected ? 'text-white' : 'text-ink'}`}>{label}</Text>
    </Pressable>
  );
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const initials = name
    .split(' ')
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2 }}
      className="bg-brand-50 items-center justify-center"
    >
      <Text className="text-brand-700 font-bold" style={{ fontSize: size * 0.36 }}>
        {initials}
      </Text>
    </View>
  );
}

export function Stars({
  value,
  size = 16,
  onChange,
}: {
  value: number;
  size?: number;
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
          <Star
            size={size}
            color={colors.star}
            fill={n <= Math.round(value) ? colors.star : 'transparent'}
          />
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
  Icon,
  title,
  body,
}: {
  Icon: LucideIcon;
  title: string;
  body: string;
}) {
  return (
    <View className="items-center py-12 px-6">
      <View className="w-16 h-16 rounded-full bg-brand-50 items-center justify-center mb-4">
        <Icon size={28} color={colors.primary} />
      </View>
      <Text className="text-base font-bold text-ink text-center">{title}</Text>
      <Text className="text-sm text-muted text-center mt-1">{body}</Text>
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
    <View className="flex-row bg-gray-100 rounded-xl p-1">
      {options.map((option) => (
        <Pressable
          key={option}
          onPress={() => onChange(option)}
          accessibilityRole="tab"
          accessibilityState={{ selected: option === value }}
          className={`flex-1 min-h-[40px] items-center justify-center rounded-lg ${
            option === value ? 'bg-white' : ''
          }`}
        >
          <Text
            className={`text-sm ${option === value ? 'font-bold text-brand-700' : 'text-muted'}`}
            numberOfLines={1}
          >
            {option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
