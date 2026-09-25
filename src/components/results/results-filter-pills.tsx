import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Clock, MapPin, Sparkles, type LucideIcon } from 'lucide-react-native';
import { ResultsFilter } from '@/hooks/use-trip-results';
import { colors } from '@/theme/colors';

const FILTERS: { key: ResultsFilter; label: string; Icon: LucideIcon }[] = [
  { key: 'best', label: 'Phù hợp nhất', Icon: Sparkles },
  { key: 'closest', label: 'Gần điểm đón', Icon: MapPin },
  { key: 'soonest', label: 'Giờ gần nhất', Icon: Clock },
];

interface Props {
  value: ResultsFilter;
  onChange: (filter: ResultsFilter) => void;
}

// Three equal-width pills: always fit the row (no clipped last pill).
// Icons are drawn in the text color — emoji (✨) disappeared on the lime pill.
export function ResultsFilterPills({ value, onChange }: Props) {
  return (
    <View style={styles.row}>
      {FILTERS.map(({ key, label, Icon }) => {
        const active = value === key;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            style={[styles.pill, active && styles.pillActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
          >
            <Icon size={14} color={active ? colors.onAccent : colors.textMuted} />
            <Text
              style={[styles.label, active && styles.labelActive]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 12, gap: 8 },
  pill: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 8,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  pillActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  label: { flexShrink: 1, fontSize: 12, fontWeight: '600', color: colors.textBody },
  labelActive: { fontWeight: '700', color: colors.onAccent },
});
