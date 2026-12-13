import { colors } from '@/theme/colors';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { UberGlyph } from '@/components/ui/uber-glyph';

export function FareCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="bg-surface rounded-2xl p-4 mb-3 border border-border">
      <Text className="text-base font-bold text-ink mb-2">{title}</Text>
      {children}
    </View>
  );
}

export function FareLine({
  label,
  detail,
  value,
  strong = false,
  valueTone = 'default',
}: {
  label: string;
  detail?: string;
  value: string;
  strong?: boolean;
  valueTone?: 'default' | 'credit' | 'deduction' | 'hold';
}) {
  const valueStyle =
    valueTone === 'credit'
      ? 'font-bold text-success'
      : valueTone === 'deduction'
        ? 'text-sm font-medium text-danger-strong'
        : valueTone === 'hold'
          ? 'text-sm font-semibold'
          : strong
            ? 'font-bold text-ink'
            : 'text-sm text-ink';
  return (
    <View className="flex-row flex-wrap items-start justify-between gap-x-3 gap-y-1 py-1.5">
      <View className="grow shrink basis-auto">
        <Text className={strong ? 'text-ink font-bold' : 'text-ink text-sm'}>{label}</Text>
        {!!detail && <Text className="text-muted text-xs mt-0.5">{detail}</Text>}
      </View>
      <Text
        className={`ml-auto text-right tabular-nums ${valueStyle}`}
        style={valueTone === 'hold' ? { color: colors.warningStrong } : undefined}
      >
        {value}
      </Text>
    </View>
  );
}

export function FareDetailsDisclosure({
  label,
  amount,
  caption,
  heading,
  accessibilityLabel,
  headingBadge,
  leading,
  highlighted = false,
  children,
}: {
  label: string;
  amount: string;
  caption?: string;
  heading: string;
  accessibilityLabel?: string;
  headingBadge?: React.ReactNode;
  leading?: React.ReactNode;
  highlighted?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? heading + ', ' + amount}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        className={
          'mb-3 min-h-11 flex-row items-center gap-3 rounded-2xl border px-4 py-3 ' +
          (highlighted
            ? 'border-primary-border bg-primary-soft active:bg-primary-border'
            : 'border-border bg-surface active:bg-surface-muted')
        }
      >
        {leading ?? <UberGlyph name="wallet" size={24} tone={highlighted ? 'primary' : 'muted'} />}
        <View className="min-w-0 flex-1">
          <Text className="text-sm font-semibold text-ink">{label}</Text>
          {caption ? <Text className="text-xs text-muted">{caption}</Text> : null}
        </View>
        <Text
          className={
            highlighted
              ? 'text-right text-base font-bold text-primary'
              : 'text-right text-base font-bold text-ink'
          }
        >
          {amount}
        </Text>
        <Icon icon={open ? ChevronUp : ChevronDown} size="sm" tone="muted" />
      </Pressable>
      {open && (
        <View className="mb-3 rounded-2xl border border-border bg-surface p-4">
          <View className="mb-2 flex-row flex-wrap items-center justify-between gap-2">
            <Text accessibilityRole="header" className="text-base font-bold text-ink">
              {heading}
            </Text>
            {headingBadge}
          </View>
          {children}
        </View>
      )}
    </>
  );
}
