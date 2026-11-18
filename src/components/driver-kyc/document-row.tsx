import React, { type ReactNode } from 'react';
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

/** One list row: icon, title, secondary lines, a status badge and a chevron. */
export function DocumentRow({
  icon,
  title,
  subtitle,
  detail,
  badge,
  badgeLabel,
  note,
  onPress,
  last,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  /** Extra secondary line, e.g. "Hạn sử dụng: 12/2028" when the API provides it. */
  detail?: string;
  /** Status badge on the trailing side. */
  badge?: ReactNode;
  /** Spoken status for screen readers (the badge is visual). */
  badgeLabel?: string;
  /** Shown under the row, e.g. the rejection reason. */
  note?: ReactNode;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <View className={last ? '' : 'border-b border-border'}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={badgeLabel ? `${title}, ${badgeLabel}` : title}
        className="min-h-16 flex-row items-center px-4 py-3.5 active:bg-canvas"
      >
        <View className="w-10 h-10 rounded-full bg-primary-soft items-center justify-center">
          <Icon icon={icon} size="md" tone="primary" />
        </View>
        <View className="ml-3 mr-2 flex-1">
          <Text className="text-[15px] font-semibold text-ink" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text className="mt-0.5 text-sm text-muted" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
          {detail ? (
            <Text className="mt-0.5 text-sm text-muted" numberOfLines={1}>
              {detail}
            </Text>
          ) : null}
        </View>
        {badge ? <View className="mr-1.5">{badge}</View> : null}
        <Icon icon={ChevronRight} size="sm" tone="subtle" />
      </Pressable>
      {note ? <View className="px-4 pb-3.5 -mt-1">{note}</View> : null}
    </View>
  );
}
