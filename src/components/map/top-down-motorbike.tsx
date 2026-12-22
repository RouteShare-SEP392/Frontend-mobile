import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { colors, mapColors } from '@/theme/colors';
import {
  MOTORBIKE_MARKER_ASPECT,
  MOTORBIKE_MARKER_VIEWBOX,
  motorbikeMarkerParts,
  type MotorbikeMarkerPalette,
} from './motorbike-marker-shape';

export const MOTORBIKE_MARKER_PALETTE: MotorbikeMarkerPalette = {
  shadow: colors.black,
  body: mapColors.vehicle,
  frame: mapColors.motorbikeFrame,
  rider: mapColors.motorbikeRider,
  helmet: mapColors.motorbikeHelmet,
};

/**
 * A ridden motorbike seen from above, front wheel pointing up (north), for live-tracking
 * maps. `rotation` is in degrees clockwise (`bearing - mapBearing`).
 */
export function TopDownMotorbike({
  rotation = 0,
  size = 44,
  testID,
}: {
  rotation?: number;
  size?: number;
  testID?: string;
}) {
  return (
    <View
      cssInterop={false}
      testID={testID}
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ rotate: `${rotation}deg` }],
      }}
    >
      <Svg width={size * MOTORBIKE_MARKER_ASPECT} height={size} viewBox={MOTORBIKE_MARKER_VIEWBOX}>
        {motorbikeMarkerParts(MOTORBIKE_MARKER_PALETTE).map(({ tag, ...props }, index) => {
          const Shape = { rect: Rect, ellipse: Ellipse, circle: Circle, path: Path }[
            tag
          ] as React.ComponentType<Record<string, unknown>>;
          return <Shape key={index} {...props} />;
        })}
      </Svg>
    </View>
  );
}
