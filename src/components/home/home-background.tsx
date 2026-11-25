import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, G, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';
import { colors, semanticColors } from '@/theme/colors';

// x, y, roof width, roof depth, and building height in the artwork's coordinate space.
const blocks = [
  [18, 40, 45, 25, 13],
  [72, 38, 30, 42, 9],
  [17, 77, 47, 22, 7],
  [140, 28, 45, 22, 9],
  [196, 24, 58, 45, 15],
  [140, 65, 33, 30, 12],
  [310, 30, 70, 29, 13],
  [316, 72, 29, 21, 8],
  [359, 74, 34, 38, 10],
  [16, 144, 32, 53, 14],
  [66, 156, 34, 30, 9],
  [20, 210, 78, 23, 8],
  [141, 155, 71, 45, 14],
  [222, 147, 33, 38, 9],
  [147, 214, 35, 50, 11],
  [207, 220, 44, 24, 8],
  [310, 141, 38, 22, 8],
  [356, 155, 43, 46, 13],
  [309, 209, 30, 46, 12],
  [358, 222, 43, 22, 9],
  [17, 301, 48, 29, 10],
  [77, 320, 25, 51, 8],
  [142, 316, 38, 22, 11],
  [192, 306, 67, 35, 10],
  [309, 305, 58, 32, 9],
  [382, 315, 32, 52, 12],
] as const;

const roof = semanticColors['home-city-roof'];
const wall = semanticColors['home-city-wall'];
const shadow = semanticColors['home-city-shadow'];

/** Static artwork, not a live map. Stays behind the screen and never handles touches. */
export function HomeBackground() {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      <Svg width="100%" height={500} viewBox="0 0 420 500" preserveAspectRatio="xMidYMin slice">
        <Defs>
          <LinearGradient id="city-fog" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.canvas} stopOpacity={0.36} />
            <Stop offset="0.34" stopColor={colors.canvas} stopOpacity={0.7} />
            <Stop offset="0.65" stopColor={colors.canvas} stopOpacity={0.99} />
            <Stop offset="1" stopColor={colors.canvas} />
          </LinearGradient>
          <LinearGradient id="city-roof" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.surface} />
            <Stop offset="1" stopColor={roof} />
          </LinearGradient>
        </Defs>
        <Rect width="420" height="500" fill={semanticColors['home-fog']} />
        <G transform="translate(-84 -110) rotate(35 210 210) scale(1.33)">
          <Path
            d="M-120 121H600M-120 282H600M120-120V600M283-120V600"
            fill="none"
            stroke={wall}
            strokeWidth={25}
            opacity={0.37}
          />
          <Path
            d="M-120 121H600M-120 282H600M120-120V600M283-120V600"
            fill="none"
            stroke={roof}
            strokeWidth={19}
          />
          {blocks.map(([x, y, w, d, h]) => (
            <G key={`${x}-${y}`}>
              <Rect
                x={x + h * 0.5}
                y={y + h * 0.75}
                width={w + 9}
                height={d + 11}
                rx={7}
                fill={shadow}
                opacity={0.09}
              />
              <Rect
                x={x + h * 0.5}
                y={y + h * 0.75}
                width={w + 4}
                height={d + 5}
                rx={4}
                fill={shadow}
                opacity={0.16}
              />
              <Polygon
                points={`${x},${y + d} ${x + w},${y + d} ${x + w + h * 0.46},${y + d + h * 0.62} ${x + h * 0.46},${y + d + h * 0.62}`}
                fill={wall}
              />
              <Polygon
                points={`${x + w},${y} ${x + w + h * 0.46},${y + h * 0.62} ${x + w + h * 0.46},${y + d + h * 0.62} ${x + w},${y + d}`}
                fill={shadow}
                opacity={0.58}
              />
              <Rect x={x} y={y} width={w} height={d} rx={1} fill="url(#city-roof)" />
            </G>
          ))}
        </G>
        <Rect width="420" height="500" fill="url(#city-fog)" />
      </Svg>
    </View>
  );
}
