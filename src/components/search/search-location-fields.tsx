import { RouteMarker } from '@/components/common/route-marker';
import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { ArrowUpDown } from 'lucide-react-native';
import type { MapLocation } from '@/constants/map-locations';
import type { LocationTarget } from '@/hooks/use-location-search';
import { colors } from '@/theme/colors';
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
  value: string;
  destination?: boolean;
  driver?: boolean;
  editing: boolean;
  query: string;
  onChangeQuery: (text: string) => void;
  onPress: () => void;
}
function LocationField({
  label,
  value,
  destination,
  driver,
  editing,
  query,
  onChangeQuery,
  onPress,
}: FieldProps) {
  return (
    <Pressable cssInterop={false} style={styles.field} onPress={onPress} accessibilityLabel={label}>
      <View cssInterop={false} style={styles.markerContainer}>
        {driver ? (
          <RouteMarker kind={destination ? 'destination' : 'origin'} />
        ) : (
          <View
            cssInterop={false}
            style={[
              styles.endpoint,
              { backgroundColor: destination ? colors.danger : colors.primary },
            ]}
          >
            <Text cssInterop={false} style={styles.endpointText}>
              {destination ? 'B' : 'A'}
            </Text>
          </View>
        )}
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
  const driver = p.purpose === 'driver';
  const originLabel = driver ? 'Điểm xuất phát' : 'Điểm đón';
  return (
    <View
      cssInterop={false}
      style={[styles.root, driver && styles.driverCard, p.editingTarget && styles.editing]}
    >
      <View cssInterop={false} style={styles.flex}>
        {driver && <View cssInterop={false} pointerEvents="none" style={styles.connector} />}
        <LocationField
          label={originLabel}
          driver={driver}
          value={p.origin?.label ?? `Chọn ${originLabel.toLowerCase()}`}
          editing={p.editingTarget === 'origin'}
          query={p.query}
          onChangeQuery={p.onChangeQuery}
          onPress={p.onPressOrigin}
        />
        {!driver && <View cssInterop={false} style={styles.divider} />}
        <LocationField
          label="Điểm đến"
          driver={driver}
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
          accessibilityLabel={
            driver ? 'Đổi điểm xuất phát và điểm đến' : 'Đổi điểm đón và điểm đến'
          }
        >
          <ArrowUpDown size={16} color={colors.textBody} />
        </Pressable>
      )}
    </View>
  );
});
const styles = StyleSheet.create({
  markerContainer: { marginRight: 12 },
  connector: {
    position: 'absolute',
    left: 11.5,
    top: 30,
    bottom: 30,
    width: 1,
    backgroundColor: colors.primaryBorder,
  },
  endpoint: {
    width: 24,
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
  driverCard: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderStrong },
  editing: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.primaryBorder },
  field: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  flex: { flex: 1 },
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
