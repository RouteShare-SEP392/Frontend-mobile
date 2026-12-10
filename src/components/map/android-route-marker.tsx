import {
  DRIVER_PIN_PATH,
  DROPOFF_HEAD_PATH,
  DROPOFF_NEEDLE_PATH,
  driverPinStyle,
  restDotSize,
  routeMarkerPresentation,
} from '@/lib/route-marker-presentation';
import { RouteMarker } from '@/components/common/route-marker';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, mapColors } from '@/theme/colors';
import { TopDownCar } from './top-down-car';
import { MOTORBIKE_SEAT, MOTORBIKE_SILHOUETTE } from './motorbike-marker-shape';
import type { GoongMapMarker } from './goong-map.types';
interface Props {
  variant?: GoongMapMarker['variant'];
  vehicleType?: GoongMapMarker['vehicleType'];
  compact?: boolean;
  bearing?: number;
  mapBearing?: number;
  mapZoom?: number;
  role: 'origin' | 'destination' | 'waypoint' | 'user';
  label?: string;
  title?: string;
  color?: string;
  icon?: 'pickup' | 'dropoff' | 'rest';
}
export function AndroidRouteMarker({
  role,
  title,
  label: markerLabel,
  color,
  variant,
  vehicleType,
  bearing,
  compact,
  mapBearing = 0,
  mapZoom = 14,
}: Props) {
  if (variant === 'rest-dot' || variant === 'requested-dot') {
    const size = variant === 'requested-dot' ? 12 : restDotSize(mapZoom);
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color ?? colors.warning,
          borderColor: colors.white,
          borderWidth: 1,
        }}
      />
    );
  }
  if (variant === 'navigation' || variant === 'vehicle') {
    const heading = bearing != null && Number.isFinite(bearing) ? bearing : 0;
    const rotation = heading - mapBearing;
    return (
      <View
        cssInterop={false}
        accessible
        accessibilityLabel={title ?? 'Vị trí xe cập nhật gần nhất'}
      >
        {vehicleType === 'MOTORBIKE' ? (
          <View
            testID="live-motorbike-marker"
            style={{ transform: [{ rotate: `${rotation}deg` }] }}
          >
            <Svg width={44} height={44} viewBox="0 0 24 38">
              <Path
                d={MOTORBIKE_SILHOUETTE}
                fill={mapColors.vehicle}
                stroke={mapColors.vehicleOutline}
                strokeWidth={1.6}
                strokeLinejoin="round"
              />
              <Path d={MOTORBIKE_SEAT} fill={mapColors.vehicleOutline} />
            </Svg>
          </View>
        ) : (
          <TopDownCar rotation={rotation} />
        )}
      </View>
    );
  }
  const driverPin = driverPinStyle(variant);
  if (driverPin)
    return (
      <View cssInterop={false} accessible accessibilityLabel={title ?? 'Điểm trên tuyến'}>
        <Svg width={driverPin.size} height={driverPin.size} viewBox="0 0 24 24">
          {driverPin.symbol === 'needle' && (
            <Path d={DROPOFF_NEEDLE_PATH} fill={colors.textSecondary} />
          )}
          <Path
            d={driverPin.symbol === 'needle' ? DROPOFF_HEAD_PATH : DRIVER_PIN_PATH}
            fill={driverPin.fill}
            stroke={driverPin.stroke}
            strokeWidth={1.8}
          />
          {driverPin.symbol === 'dot' && <Circle cx={12} cy={9.5} r={2.7} fill={colors.white} />}
        </Svg>
      </View>
    );
  if (role === 'user' || variant === 'user')
    return (
      <View
        cssInterop={false}
        accessible
        accessibilityLabel="Vị trí hiện tại của bạn"
        style={styles.user}
      />
    );
  const presentation = routeMarkerPresentation({
    role,
    variant,
    label: markerLabel,
    color:
      color ??
      (role === 'origin'
        ? mapColors.pickup
        : role === 'destination'
          ? mapColors.dropoff
          : mapColors.rest),
  });
  return (
    <View
      cssInterop={false}
      accessible
      accessibilityLabel={
        title ??
        (role === 'origin'
          ? 'Điểm xuất phát'
          : role === 'destination'
            ? 'Điểm đến'
            : `Điểm nghỉ ${markerLabel ?? ''}`)
      }
    >
      <RouteMarker
        kind={presentation.kind}
        solidDestination
        index={presentation.index}
        compact={compact}
        surfaceColor="transparent"
        pinColor={variant === 'pin' ? color : undefined}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  user: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.info,
    borderWidth: 3,
    borderColor: colors.white,
  },
});
