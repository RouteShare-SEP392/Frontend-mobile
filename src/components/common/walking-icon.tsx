import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';
import { colors } from '@/theme/colors';

export function WalkingIcon({
  size = 19,
  color = colors.textSecondary,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={13} cy={4} r={2} fill={color} />
      <Path
        d="M9 21l2-6m5 6-2-5-3-3 1-5m-6 5 3-3 3-2 3 4 3 1"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
