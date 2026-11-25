import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme/colors';

/** Identity backdrop shared by the account tab and its personal information screen. */
export function ProfileWash() {
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="profile-wash" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={colors.primarySoft} />
            <Stop offset="100%" stopColor={colors.canvas} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#profile-wash)" />
      </Svg>
    </View>
  );
}
