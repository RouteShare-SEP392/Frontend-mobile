import React from 'react';
import { View } from 'react-native';
import Svg, { Ellipse, Path, Rect } from 'react-native-svg';
import { colors, mapColors } from '@/theme/colors';

const GLASS = colors.text;
const ROOF = colors.canvas;

/**
 * A car seen from above with its nose pointing up (north), drawn for live-tracking maps.
 * `rotation` is in degrees clockwise; callers pass `bearing - mapBearing` so the nose
 * follows the direction of travel whatever the map's own rotation is.
 */
export function TopDownCar({ rotation = 0, size = 44 }: { rotation?: number; size?: number }) {
  return (
    <View
      cssInterop={false}
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ rotate: `${rotation}deg` }],
      }}
    >
      <Svg width={size * 0.55} height={size} viewBox="0 0 24 44">
        {/* soft ground shadow */}
        <Rect x={1.5} y={2.5} width={21} height={41} rx={8.5} fill={colors.black} opacity={0.16} />
        {/* mirrors */}
        <Ellipse
          cx={1.6}
          cy={15}
          rx={1.6}
          ry={1.1}
          fill={mapColors.vehicle}
          stroke={mapColors.vehicleOutline}
          strokeWidth={0.6}
        />
        <Ellipse
          cx={22.4}
          cy={15}
          rx={1.6}
          ry={1.1}
          fill={mapColors.vehicle}
          stroke={mapColors.vehicleOutline}
          strokeWidth={0.6}
        />
        {/* body */}
        <Rect
          x={2.5}
          y={1}
          width={19}
          height={41}
          rx={8}
          fill={mapColors.vehicle}
          stroke={mapColors.vehicleOutline}
          strokeWidth={1}
        />
        {/* headlights and tail lights */}
        <Rect x={4.6} y={2.6} width={4} height={1.6} rx={0.8} fill={colors.star} />
        <Rect x={15.4} y={2.6} width={4} height={1.6} rx={0.8} fill={colors.star} />
        <Rect x={4.6} y={38.8} width={4} height={1.5} rx={0.75} fill={colors.danger} />
        <Rect x={15.4} y={38.8} width={4} height={1.5} rx={0.75} fill={colors.danger} />
        {/* windshield, roof, rear glass */}
        <Path d="M5.2 14.2 Q12 10.6 18.8 14.2 L17.6 19.4 Q12 17.8 6.4 19.4 Z" fill={GLASS} />
        <Rect x={6.6} y={19.6} width={10.8} height={11.4} rx={2} fill={ROOF} />
        <Path d="M6.4 31.2 Q12 32.8 17.6 31.2 L18.6 35.4 Q12 37.6 5.4 35.4 Z" fill={GLASS} />
        {/* side windows */}
        <Path d="M4.6 16 L5.9 20 L5.9 30.4 L4.6 33 Z" fill={GLASS} opacity={0.85} />
        <Path d="M19.4 16 L18.1 20 L18.1 30.4 L19.4 33 Z" fill={GLASS} opacity={0.85} />
      </Svg>
    </View>
  );
}
