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
      style={styles.badge}
    >
      <View
        cssInterop={false}
        style={[
          styles.letter,
          { backgroundColor: role === 'origin' ? colors.primary : colors.danger },
        ]}
      >
        <Text cssInterop={false} style={styles.letterText}>
          {letter}
        </Text>
      </View>
      <Text cssInterop={false} style={styles.label}>
        {label}
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  letter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  label: { color: colors.text, fontWeight: '700', fontSize: 12, paddingRight: 6 },
  user: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.info,
    borderWidth: 3,
    borderColor: colors.white,
  },
});
