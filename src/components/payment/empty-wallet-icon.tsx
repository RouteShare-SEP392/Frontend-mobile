import React from 'react';
import { View } from 'react-native';
import Svg, { Ellipse, Path, Rect, Circle } from 'react-native-svg';
import { palette } from '@/theme/tokens';

export function EmptyWalletIcon() {
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={152} height={112} viewBox="0 0 152 112">
        <Ellipse cx={76} cy={100} rx={53} ry={7} fill={palette.amber[300]} opacity={0.35} />
        <Path d="M28 44 45 22q4-5 11-4l59 13q8 2 9 10l2 14Z" fill={palette.amber[700]} />
        <Path d="M34 46 49 27q3-4 8-3l57 13q4 1 5 6l1 8Z" fill={palette.amber[200]} />
        <Path d="M31 46q31-14 82-5l12 13H32Z" fill={palette.amber[900]} />
        <Rect x={24} y={45} width={105} height={49} rx={13} fill={palette.amber[700]} />
        <Path
          d="M24 58c0-8 5-13 13-13h77c8 0 13 5 13 13v17c0 8-5 13-13 13H37c-8 0-13-5-13-13Z"
          fill={palette.amber[500]}
        />
        <Path
          d="M35 57h66"
          stroke={palette.amber[200]}
          strokeWidth={2}
          strokeDasharray="3 5"
          strokeLinecap="round"
        />
        <Rect x={101} y={60} width={33} height={19} rx={7} fill={palette.amber[800]} />
        <Circle cx={112} cy={69.5} r={3} fill={palette.amber[200]} />
        <Path
          d="m18 29-5-5m15-2-2-7m107 10 6-5"
          stroke={palette.amber[500]}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}
