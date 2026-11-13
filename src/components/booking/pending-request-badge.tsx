import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';

export function PendingRequestBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <Text accessibilityLabel={`${count} yêu cầu chờ duyệt`} style={styles.badge}>
      {count > 99 ? '99+' : count}
    </Text>
  );
}
const styles = StyleSheet.create({
  badge: {
    minWidth: 22,
    height: 22,
    lineHeight: 22,
    borderRadius: 11,
    paddingHorizontal: 5,
    backgroundColor: colors.danger,
    color: colors.white,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },
});
