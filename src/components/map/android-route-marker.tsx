import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';
interface Props {
  role: 'origin' | 'destination' | 'user';
  title?: string;
}
export function AndroidRouteMarker({ role, title }: Props) {
  if (role === 'user')
    return (
      <View
        cssInterop={false}
        accessible
        accessibilityLabel="Vị trí hiện tại của bạn"
        style={styles.user}
      />
    );
  const letter = role === 'origin' ? 'A' : 'B';
  const label = title ?? (role === 'origin' ? 'Điểm đón' : 'Điểm đến');
  return (
    <View
      cssInterop={false}
      accessible
      accessibilityLabel={`${letter}: ${label}`}
      style={styles.pin}
    >
      <View
        cssInterop={false}
        style={[styles.letter, role === 'origin' ? styles.originHead : styles.destinationHead]}
      >
        <Text cssInterop={false} style={styles.letterText}>
          {letter}
        </Text>
      </View>
      <View
        cssInterop={false}
        style={[styles.tip, role === 'origin' ? styles.originTip : styles.destinationTip]}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  pin: { width: 28, height: 36, alignItems: 'center' },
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
