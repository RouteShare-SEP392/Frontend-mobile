import React, { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import {
  ChevronDown,
  ChevronUp,
  Clock3,
  Users,
  Armchair,
  MapPin,
  Wallet,
} from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { PendingRequestBadge } from '@/components/booking/pending-request-badge';

const accents = {
  pending: { icon: Clock3, color: '#92400e', background: '#fffbeb' },
  confirmed: { icon: Users, color: '#1d4ed8', background: '#eff6ff' },
  seats: { icon: Armchair, color: colors.primary, background: colors.primarySoft },
  route: { icon: MapPin, color: colors.textSecondary, background: colors.surfaceMuted },
  cost: { icon: Wallet, color: '#6d28d9', background: '#f5f3ff' },
};

export function TripSection({
  title,
  summary,
  children,
  defaultExpanded = false,
  ready = true,
  badge = 0,
  collapsible = true,
  tone,
}: {
  title: string;
  summary: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  ready?: boolean;
  badge?: number;
  collapsible?: boolean;
  tone?: keyof typeof accents;
}) {
  const [expanded, setExpanded] = useState<boolean | null>(() => (ready ? defaultExpanded : null));
  // Latch the initial choice only after the asynchronous summary is available.
  if (!collapsible && expanded !== false) setExpanded(false);
  else if (ready && expanded === null) setExpanded(defaultExpanded);
  const open = expanded ?? defaultExpanded;
  const accent = tone ? accents[tone] : undefined;
  const Icon = accent?.icon;
  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setExpanded(!open)}
        disabled={!collapsible}
        accessibilityRole={collapsible ? 'button' : undefined}
        accessibilityLabel={title}
        accessibilityState={collapsible ? { expanded: open } : undefined}
        style={styles.header}
      >
        {Icon && accent && (
          <View style={[styles.icon, { backgroundColor: accent.background }]}>
            <Icon size={16} color={accent.color} />
          </View>
        )}
        <View style={styles.text}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            <PendingRequestBadge count={badge} />
          </View>
          <Text style={styles.summary} numberOfLines={2}>
            {summary}
          </Text>
        </View>
        {collapsible &&
          (open ? (
            <ChevronUp size={18} color={colors.textSecondary} />
          ) : (
            <ChevronDown size={18} color={colors.textSecondary} />
          ))}
      </Pressable>
      {collapsible && open && <View style={styles.body}>{children}</View>}
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  header: { minHeight: 76, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1 },
  icon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: colors.text, flexShrink: 1 },
  summary: { fontSize: 12, lineHeight: 18, color: colors.textSecondary, marginTop: 5 },
  body: { padding: 16, paddingTop: 0 },
});
