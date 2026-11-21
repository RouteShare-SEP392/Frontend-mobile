import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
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
}: {
  label: string;
  detail?: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View className="flex-row flex-wrap items-start justify-between gap-x-3 gap-y-1 py-1.5">
      <View className="grow shrink basis-auto">
        <Text className={strong ? 'text-ink font-bold' : 'text-ink text-sm'}>{label}</Text>
        {!!detail && <Text className="text-muted text-xs mt-0.5">{detail}</Text>}
      </View>
      <Text
        className={
          strong ? 'ml-auto text-right text-ink font-bold' : 'ml-auto text-right text-ink text-sm'
        }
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
  const close = () => setOpen(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? heading + ', ' + amount}
        onPress={() => setOpen(true)}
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
        <Icon icon={ChevronRight} size="sm" tone="muted" />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <View className="flex-1 justify-center bg-ink/40 px-5 py-12">
          <View accessibilityViewIsModal className="max-h-full rounded-2xl bg-surface p-4">
            <View className="mb-3 flex-row flex-wrap items-center justify-between gap-2">
              <Text accessibilityRole="header" className="text-lg font-bold text-ink">
                {heading}
              </Text>
              {headingBadge}
            </View>
            <ScrollView bounces={false}>{children}</ScrollView>
            <View className="mt-3">
              <Button variant="secondary" onPress={close} fullWidth>
                Đóng
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
