import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { ATTENTION_LABEL, type DocumentAttention } from '@/lib/driver-document';

const PILL: Record<DocumentAttention, { box: string; text: string }> = {
  NOT_SUBMITTED: { box: 'bg-surface-muted', text: 'text-muted' },
  PENDING: { box: 'bg-warning-soft', text: 'text-warning-strong' },
  REJECTED: { box: 'bg-danger-soft', text: 'text-danger-strong' },
  EXPIRING: { box: 'bg-expiring-soft', text: 'text-expiring' },
  EXPIRED: { box: 'bg-danger-soft', text: 'text-danger-strong' },
};

/** Small status pill; only rendered when the driver has something to act on. */
export function AttentionPill({ attention }: { attention: DocumentAttention }) {
  const style = PILL[attention];
  return (
    <View className={`rounded-full px-2.5 py-1 ${style.box}`}>
      <Text className={`text-[11px] font-bold ${style.text}`}>{ATTENTION_LABEL[attention]}</Text>
    </View>
  );
}

/** One list row: icon, title, a single secondary line, optional pill and a chevron. */
export function DocumentRow({
  icon,
  title,
  subtitle,
  attention,
  onPress,
  last,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  attention?: DocumentAttention | null;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={attention ? `${title}, ${ATTENTION_LABEL[attention]}` : title}
      className={`min-h-14 flex-row items-center px-4 py-3.5 active:bg-canvas ${
        last ? '' : 'border-b border-border'
      }`}
    >
      <Icon icon={icon} size="md" tone="primary" />
      <View className="ml-3 mr-2 flex-1">
        <Text className="text-sm font-semibold text-ink" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text className="mt-0.5 text-xs text-muted" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {attention ? (
        <View className="mr-1.5">
          <AttentionPill attention={attention} />
        </View>
      ) : null}
      <Icon icon={ChevronRight} size="sm" tone="subtle" />
    </Pressable>
  );
}
