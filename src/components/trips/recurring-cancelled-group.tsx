import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RecurringBadge } from '@/components/ui/primitives';
import { formatVietnamDisplayDate } from '@/lib/trip-calendar';
import type { MyTripEntry } from '@/lib/my-trip-list';
import { colors } from '@/theme/colors';
import { HistoryOutcomeBadge } from './trip-history-row';

function dateRange(entries: MyTripEntry[]): string {
  const days = entries.map((entry) => entry.departureAt).sort();
  const first = formatVietnamDisplayDate(days[0]);
  const last = formatVietnamDisplayDate(days[days.length - 1]);
  return first === last ? first : `${first} → ${last}`;
}

/** One row for consecutive cancelled occurrences of a recurring trip; tap to show each occurrence. */
export function RecurringCancelledGroup({
  entries,
  expanded,
  onToggle,
  children,
}: {
  entries: MyTripEntry[];
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`Chuyến định kỳ đã hủy, ${entries.length} lượt`}
        onPress={onToggle}
        className="bg-surface active:bg-surface-muted"
        style={styles.header}
      >
        <View style={styles.top}>
          <RecurringBadge />
          <HistoryOutcomeBadge outcome="CANCELLED" />
        </View>
        <Text style={styles.title}>Định kỳ · {entries.length} lượt đã hủy</Text>
        <Text style={styles.meta}>
          {dateRange(entries)} · {expanded ? 'Ẩn danh sách' : 'Xem danh sách'}
        </Text>
      </Pressable>
      {expanded ? <View style={styles.children}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingVertical: 14, gap: 4 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  meta: { fontSize: 13, color: colors.textMuted },
  children: { borderLeftWidth: 2, borderLeftColor: colors.border, marginLeft: 20 },
});
