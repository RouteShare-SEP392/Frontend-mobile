import React, { type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { Badge, type BadgeTone } from '@/components/ui/primitives';
import { ATTENTION_LABEL, type DocumentAttention } from '@/lib/driver-document';

const PILL_TONE: Record<DocumentAttention, BadgeTone> = {
  NOT_SUBMITTED: 'neutral',
  PENDING: 'warning',
  REJECTED: 'danger',
  EXPIRING: 'caution',
  EXPIRED: 'danger',
};

/** Status pill; only rendered when the driver has something to act on. */
export function AttentionPill({ attention }: { attention: DocumentAttention }) {
  return <Badge label={ATTENTION_LABEL[attention]} tone={PILL_TONE[attention]} />;
}

/** One list row: icon, title, a single secondary line, optional pill and a chevron. */
export function DocumentRow({
  icon,
  leading,
  title,
  subtitle,
  attention,
  onPress,
  last,
}: {
  icon?: LucideIcon;
  /** Custom leading art (e.g. a status mark or vehicle tile) instead of `icon`. */
  leading?: ReactNode;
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
      {leading ?? (icon ? <Icon icon={icon} size="md" tone="primary" /> : null)}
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
