import { formatRecordedVnd } from '@/lib/cost-estimate';
import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RouteEndpoints } from '@/components/common/route-endpoints';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { Badge, RecurringBadge, type BadgeTone } from '@/components/ui/primitives';
import { formatVietnamTimeHm } from '@/lib/trip-calendar';
import type { HistoryOutcome } from '@/lib/my-trip-list';
import { colors } from '@/theme/colors';

const OUTCOME_BADGE: Record<HistoryOutcome, { label: string; tone: BadgeTone }> = {
  COMPLETED: { label: 'Hoàn thành', tone: 'neutral' },
  CANCELLED: { label: 'Đã hủy', tone: 'neutral' },
  EXPIRED: { label: 'Hết hạn', tone: 'warning' },
};

export function HistoryOutcomeBadge({ outcome }: { outcome: HistoryOutcome }) {
  const { label, tone } = OUTCOME_BADGE[outcome];
  return (
    <View accessible accessibilityLabel={label}>
      <Badge label={label} tone={tone} variant="outline" icon={false} />
    </View>
  );
}

export function HistoryAmount({ amount }: { amount: number }) {
  const sign = amount > 0 ? '+' : amount < 0 ? '-' : '';
  const color = amount > 0 ? 'text-primary' : amount < 0 ? 'text-danger' : 'text-ink';
  return (
    <Text className={`text-base font-semibold tabular-nums ${color}`}>
      {sign}
      {formatRecordedVnd(Math.abs(amount))}
    </Text>
  );
}

interface TripHistoryRowProps {
  isDriver: boolean;
  recurring: boolean;
  outcome: HistoryOutcome;
  origin: string;
  destination: string;
  date: string;
  vehicleLabel: string;
  /** Short system explanation, shown only when the cancellation was caused by a schedule or route change. */
  reasonLine?: string;
  amount?: ReactNode;
  onOpen: () => void;
  onRebook?: () => void;
}

/** One history entry: role and outcome on top, route, time and vehicle below. */
export function TripHistoryRow({
  isDriver,
  recurring,
  outcome,
  origin,
  destination,
  date,
  vehicleLabel,
  reasonLine,
  amount,
  onOpen,
  onRebook,
}: TripHistoryRowProps) {
  return (
    <View className="bg-surface" style={styles.item}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Mở chi tiết chuyến đi"
        onPress={onOpen}
        className="bg-surface active:bg-surface-muted"
      >
        <View style={styles.heading}>
          <View style={styles.roleRow}>
            <View style={styles.roleTag}>
              <UberGlyph name={isDriver ? 'driver' : 'account'} size={16} tone="muted" />
              <Text style={styles.roleText}>{isDriver ? 'Tài xế' : 'Hành khách'}</Text>
            </View>
            {recurring && <RecurringBadge />}
          </View>
          {outcome === 'COMPLETED' ? amount : <HistoryOutcomeBadge outcome={outcome} />}
        </View>
        <RouteEndpoints origin={origin} destination={destination} numberOfLines={1} />
        {reasonLine ? <Text style={styles.reason}>{reasonLine}</Text> : null}
      </Pressable>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Mở chi tiết chuyến đi"
          onPress={onOpen}
          style={styles.tripMeta}
        >
          <Text style={styles.meta} numberOfLines={1}>
            {[formatVietnamTimeHm(date), vehicleLabel].filter(Boolean).join(' · ')}
          </Text>
        </Pressable>
        {onRebook && (
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Tìm chuyến mới với điểm đón và điểm trả này"
            onPress={onRebook}
            style={styles.rebook}
          >
            <Text className="text-base font-semibold text-primary">Đặt lại →</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { paddingHorizontal: 20, paddingVertical: 14 },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  roleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  roleTag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  roleText: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  meta: { flexShrink: 1, fontSize: 13, color: colors.textMuted },
  reason: { marginTop: 6, fontSize: 13, color: colors.textSecondary },
  tripMeta: { flex: 1, minWidth: 0 },
  rebook: { minHeight: 44, justifyContent: 'center' },
});
