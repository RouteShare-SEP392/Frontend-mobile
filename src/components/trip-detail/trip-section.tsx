import React, { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Clock3, Users, Car, MapPin, Wallet } from '@/components/ui/solid-icons';
import { Icon, type IconTone } from '@/components/ui/icon';
import { colors } from '@/theme/colors';
import { PendingRequestBadge } from '@/components/booking/pending-request-badge';

const accents: Record<
  'pending' | 'confirmed' | 'seats' | 'route' | 'cost',
  { icon: typeof Clock3; tone: IconTone; background: string }
> = {
  pending: { icon: Clock3, tone: 'warning', background: colors.warningSoft },
  confirmed: { icon: Users, tone: 'info', background: colors.infoSoft },
  seats: { icon: Car, tone: 'primary', background: colors.primarySoft },
  route: { icon: MapPin, tone: 'muted', background: colors.surfaceMuted },
  cost: { icon: Wallet, tone: 'primary', background: colors.primarySoft },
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
  leading,
  amount,
}: {
  title: string;
  summary?: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  ready?: boolean;
  badge?: number;
  collapsible?: boolean;
  tone?: keyof typeof accents;
  leading?: React.ReactNode;
  amount?: string;
}) {
  const [expanded, setExpanded] = useState<boolean | null>(() => (ready ? defaultExpanded : null));
  // Latch the initial choice only after the asynchronous summary is available.
  if (!collapsible && expanded !== false) setExpanded(false);
  else if (ready && expanded === null) setExpanded(defaultExpanded);
  const open = expanded ?? defaultExpanded;
  const accent = tone ? accents[tone] : undefined;
  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setExpanded(!open)}
        disabled={!collapsible}
        accessibilityRole={collapsible ? 'button' : undefined}
        accessibilityLabel={amount ? title + ', ' + amount : title}
        accessibilityState={collapsible ? { expanded: open } : undefined}
        cssInterop={false}
        style={[styles.header, amount && open ? styles.highlighted : null]}
      >
        {leading || accent ? (
          <View style={[styles.icon, { backgroundColor: accent?.background }]}>
            {leading ?? (accent && <Icon icon={accent.icon} size="sm" tone={accent.tone} />)}
          </View>
        ) : null}
        <View style={styles.text}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            <PendingRequestBadge count={badge} />
          </View>
          {summary ? (
            <Text style={styles.summary} numberOfLines={2}>
              {summary}
            </Text>
          ) : null}
        </View>
        {amount ? <Text style={styles.amount}>{amount}</Text> : null}
        {collapsible && <Icon icon={open ? ChevronUp : ChevronDown} size="md" tone="muted" />}
      </Pressable>
      {collapsible && open && <View style={styles.body}>{children}</View>}
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  header: { minHeight: 76, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, minWidth: 0 },
  highlighted: { backgroundColor: colors.primarySoft },
  amount: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
    flexShrink: 0,
    textAlign: 'right',
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: colors.text, flexShrink: 1 },
  summary: { fontSize: 12, lineHeight: 18, color: colors.textSecondary, marginTop: 5 },
  body: { padding: 16, paddingTop: 0 },
});
