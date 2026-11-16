import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { X } from 'lucide-react-native';
import { ArrowUpDown } from '@/components/ui/solid-icons';
import { UberGlyph } from '@/components/ui/uber-glyph';
import type { MapLocation } from '@/constants/map-locations';
import type { LocationTarget } from '@/hooks/use-location-search';
import { colors } from '@/theme/colors';
import { map, semantic } from '@/theme/tokens';
import { Icon } from '@/components/ui/icon';

interface Props {
  purpose?: 'driver' | 'passenger';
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
  value?: string;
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
      <View cssInterop={false} style={styles.markerContainer}>
        {destination ? (
          <UberGlyph name="pin" size={18} tone="map-dropoff" />
        ) : (
          <View cssInterop={false} style={styles.pickupDot} />
        )}
      </View>
      <View cssInterop={false} style={styles.flex}>
        {editing ? (
          <View cssInterop={false} style={styles.inputRow}>
            <TextInput
              cssInterop={false}
              value={query}
              onChangeText={onChangeQuery}
              placeholder={label}
              placeholderTextColor={colors.textSubtle}
              autoFocus
              returnKeyType="search"
              style={styles.input}
              accessibilityLabel={label}
            />
            {query.length > 0 && (
              <Pressable
                cssInterop={false}
                onPress={() => onChangeQuery('')}
                hitSlop={8}
                style={styles.clearButton}
                accessibilityRole="button"
                accessibilityLabel="Xóa nội dung"
              >
                <View cssInterop={false} style={styles.clearBadge}>
                  <Icon icon={X} size="xs" tone="on-primary" strokeWidth={3} />
                </View>
              </Pressable>
            )}
          </View>
        ) : (
          <Text
            cssInterop={false}
            style={[styles.value, !value && styles.placeholder]}
            numberOfLines={1}
          >
            {value || label}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
export const SearchLocationFields = React.memo(function SearchLocationFields(p: Props) {
  const driver = p.purpose === 'driver';
  const originLabel = driver ? 'Điểm xuất phát' : 'Điểm đón';
  return (
    <View
      cssInterop={false}
      style={[styles.root, driver && styles.driverCard, p.editingTarget && styles.editing]}
    >
      <View cssInterop={false} style={styles.flex}>
        {driver ? (
          <View cssInterop={false} pointerEvents="none" style={styles.connector} />
        ) : (
          <View cssInterop={false} pointerEvents="none" style={styles.dottedConnector}>
            {[0, 1, 2].map((i) => (
              <View key={i} cssInterop={false} style={styles.connectorDot} />
            ))}
          </View>
        )}
        <LocationField
          label={originLabel}
          value={p.origin?.label}
          editing={p.editingTarget === 'origin'}
          query={p.query}
          onChangeQuery={p.onChangeQuery}
          onPress={p.onPressOrigin}
        />
        {!driver && <View cssInterop={false} style={styles.divider} />}
        <LocationField
          label="Điểm đến"
          value={p.destination?.label}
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
          accessibilityLabel={
            driver ? 'Đổi điểm xuất phát và điểm đến' : 'Đổi điểm đón và điểm đến'
          }
        >
          <Icon icon={ArrowUpDown} size="sm" tone="ink" />
        </Pressable>
      )}
    </View>
  );
});
const styles = StyleSheet.create({
  markerContainer: { width: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  pickupDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: map.pickup,
    borderWidth: 3,
    borderColor: semantic['primary-soft'],
  },
  connector: {
    position: 'absolute',
    left: 11.5,
    top: 24,
    bottom: 24,
    width: 1,
    backgroundColor: colors.primaryBorder,
  },
  dottedConnector: {
    position: 'absolute',
    left: 0,
    width: 24,
    top: 34,
    bottom: 34,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  connectorDot: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: colors.textSubtle,
  },
  root: {
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  driverCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong },
  editing: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.primaryBorder },
  field: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  flex: { flex: 1 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, color: colors.text, fontSize: 15, fontWeight: '700', paddingVertical: 0 },
  clearButton: { marginLeft: 8, justifyContent: 'center', alignItems: 'center' },
  clearBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.textSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: { color: colors.text, fontSize: 15, fontWeight: '700' },
  placeholder: { color: colors.textSubtle, fontWeight: '500' },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: 24 },
  swap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});
