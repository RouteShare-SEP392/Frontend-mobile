import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme/colors';
import { MAP_SHEET_RATIOS } from '@/lib/map-viewport';

export interface MapPanelHandleProps {
  index: number;
  height: number;
  onSnap: (index: number) => void;
  onPosition: (height: number) => void;
}
export function MapPanelHandle({ index, onSnap }: MapPanelHandleProps) {
  return (
    <View
      cssInterop={false}
      style={styles.container}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Kéo bảng thông tin bản đồ"
      accessibilityValue={{ text: `Thông tin ${Math.round(MAP_SHEET_RATIOS[index] * 100)}%` }}
      accessibilityActions={[
        { name: 'increment', label: 'Mở rộng thông tin' },
        { name: 'decrement', label: 'Thu gọn thông tin' },
      ]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (nativeEvent.actionName === 'increment') onSnap(Math.min(2, index + 1));
        if (nativeEvent.actionName === 'decrement') onSnap(Math.max(0, index - 1));
      }}
    >
      <View cssInterop={false} style={styles.indicator} />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { height: 28, alignItems: 'center', justifyContent: 'center' },
  indicator: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong },
});
