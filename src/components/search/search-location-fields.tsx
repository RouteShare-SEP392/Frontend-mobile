import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { ArrowUpDown } from 'lucide-react-native';
import type { MapLocation } from '@/constants/map-locations';
import type { LocationTarget } from '@/hooks/use-location-search';
import { colors } from '@/theme/colors';
interface Props {
  origin: MapLocation | null;
  destination: MapLocation | null;
  editingTarget: LocationTarget | null;
  query: string;
  onChangeQuery: (text: string) => void;
  onPressOrigin: () => void;
  onPressDestination: () => void;
  onSwap: () => void;
}
interface FieldProps {
  label: string;
  value: string;
  destination?: boolean;
  editing: boolean;
  query: string;
  onChangeQuery: (text: string) => void;
  onPress: () => void;
}
function LocationField({
  label,
  value,
  destination,
  editing,
  query,
  onChangeQuery,
  onPress,
}: FieldProps) {
  return (
    <Pressable cssInterop={false} style={styles.field} onPress={onPress} accessibilityLabel={label}>
      <View
        cssInterop={false}
        style={[styles.endpoint, { backgroundColor: destination ? colors.danger : colors.primary }]}
      >
        <Text cssInterop={false} style={styles.endpointText}>
          {destination ? 'B' : 'A'}
        </Text>
      </View>
      <View cssInterop={false} style={styles.flex}>
        <Text cssInterop={false} style={[styles.label, editing && styles.activeLabel]}>
          {label}
        </Text>
        {editing ? (
          <TextInput
            cssInterop={false}
            value={query}
            onChangeText={onChangeQuery}
            placeholder={value}
            placeholderTextColor={colors.textSubtle}
            autoFocus
            returnKeyType="search"
            style={styles.input}
            accessibilityLabel={label}
          />
        ) : (
          <Text cssInterop={false} style={styles.value} numberOfLines={1}>
            {value}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
export const SearchLocationFields = React.memo(function SearchLocationFields(p: Props) {
  return (
    <View cssInterop={false} style={[styles.root, p.editingTarget && styles.editing]}>
      <View cssInterop={false} style={styles.flex}>
        <LocationField
          label="Điểm đón"
          value={p.origin?.label ?? 'Chọn điểm đón'}
          editing={p.editingTarget === 'origin'}
          query={p.query}
          onChangeQuery={p.onChangeQuery}
          onPress={p.onPressOrigin}
        />
        <View cssInterop={false} style={styles.divider} />
        <LocationField
          label="Điểm đến"
          value={p.destination?.label ?? 'Chọn điểm đến'}
          destination
          editing={p.editingTarget === 'destination'}
          query={p.query}
          onChangeQuery={p.onChangeQuery}
          onPress={p.onPressDestination}
        />
      </View>
      {!p.editingTarget && (
        <Pressable
          cssInterop={false}
          onPress={p.onSwap}
          style={styles.swap}
          accessibilityRole="button"
          accessibilityLabel="Đổi điểm đón và điểm đến"
        >
          <ArrowUpDown size={16} color={colors.textBody} />
        </Pressable>
      )}
    </View>
  );
});
const styles = StyleSheet.create({
  endpoint: {
    width: 24,
    marginRight: 12,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endpointText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  root: {
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.canvas,
  },
  editing: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.primaryBorder },
  field: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  flex: { flex: 1 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, marginRight: 12 },
  destination: {
    borderRadius: 2,
    backgroundColor: colors.accent,
    borderWidth: 1,
    borderColor: colors.primaryDark,
  },
  label: { color: colors.textSecondary, fontSize: 10, fontWeight: '700' },
  activeLabel: { color: colors.primary },
  input: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 2, paddingVertical: 0 },
  value: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: 24 },
  swap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});
