import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';
import { Coffee, UserRound, Flag } from 'lucide-react-native';
interface Props {
  role: 'origin' | 'destination' | 'waypoint' | 'user';
  label?: string;
  title?: string;
  color?: string;
  icon?: 'pickup' | 'dropoff' | 'rest';
}
export function AndroidRouteMarker({ role, title, label: markerLabel, color, icon }: Props) {
  if (role === 'user')
    return (
      <View
        cssInterop={false}
        accessible
        accessibilityLabel="Vị trí hiện tại của bạn"
        style={styles.user}
      />
    );
  const letter =
    markerLabel === ''
      ? ''
      : role === 'origin'
        ? markerLabel === 'Đ'
          ? 'Đ'
          : 'A'
        : role === 'destination'
          ? markerLabel === 'T'
            ? 'T'
            : 'B'
          : (markerLabel ?? '');
  const label = title ?? (role === 'origin' ? 'Điểm đón' : 'Điểm đến');
  const Icon =
    icon === 'rest' ? Coffee : icon === 'pickup' ? UserRound : icon === 'dropoff' ? Flag : null;
  const compact = markerLabel === '' && !Icon;
  return (
    <View
      cssInterop={false}
      accessible
      accessibilityLabel={letter ? `${letter}: ${label}` : label}
      style={[styles.pin, compact && styles.compactPin]}
    >
      <View
        cssInterop={false}
        style={[
          styles.letter,
          compact && styles.compactHead,
          role === 'origin'
            ? styles.originHead
            : role === 'destination'
              ? styles.destinationHead
              : styles.waypointHead,
          color ? { backgroundColor: color } : undefined,
        ]}
      >
        {Icon ? (
          <Icon size={16} color={colors.white} strokeWidth={2.5} />
        ) : (
          <Text cssInterop={false} style={styles.letterText}>
            {letter}
          </Text>
        )}
      </View>
      <View
        cssInterop={false}
        style={[
          styles.tip,
          compact && styles.compactTip,
          role === 'origin'
            ? styles.originTip
            : role === 'destination'
              ? styles.destinationTip
              : styles.waypointTip,
          color ? { borderTopColor: color } : undefined,
        ]}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  pin: { width: 28, height: 36, alignItems: 'center' },
  compactPin: { width: 22, height: 32 },
  compactHead: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5 },
  compactTip: { borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 12 },
  letter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  waypointHead: { backgroundColor: colors.warning },
  waypointTip: { borderTopColor: colors.warning },
  originHead: { backgroundColor: colors.primary },
  destinationHead: { backgroundColor: colors.danger },
  letterText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  tip: {
    width: 0,
    height: 0,
    marginTop: -2,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  originTip: { borderTopColor: colors.primary },
  destinationTip: { borderTopColor: colors.danger },
  user: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.info,
    borderWidth: 3,
    borderColor: colors.white,
  },
});
