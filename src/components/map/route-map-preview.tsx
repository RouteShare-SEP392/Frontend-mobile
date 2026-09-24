import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, Text as SvgText } from 'react-native-svg';
import type { GeoAddress } from '@/types/trip';

interface RouteMapPreviewProps {
  origin: GeoAddress | null;
  destination: GeoAddress | null;
  height?: number;
  distanceKm?: number;
  durationMinutes?: number;
}

/** Cross-platform SVG route map preview — replaces native Mapbox binary to support Expo Go and Web without crash. */
export function RouteMapPreview({
  origin,
  destination,
  height = 210,
  distanceKm,
  durationMinutes,
}: RouteMapPreviewProps) {
  const hasRoute = Boolean(origin && destination);

  return (
    <View style={[styles.container, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 380 210">
        <Rect width="380" height="210" fill="#f0fdf4" />

        {/* Decorative Grid Lines */}
        <Path
          d="M0,40 L380,45 M0,100 L380,105 M0,160 L380,155"
          stroke="#dcfce7"
          strokeWidth="1.5"
          fill="none"
        />
        <Path
          d="M60,0 L65,210 M160,0 L155,210 M260,0 L265,210"
          stroke="#dcfce7"
          strokeWidth="1.5"
          fill="none"
        />

        {hasRoute ? (
          <>
            {/* S-curve route path */}
            <Path
              d="M70,150 C140,150 160,60 310,60"
              stroke="#10b981"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />

            {/* Origin Pin (Blue) */}
            <Circle cx="70" cy="150" r="8" fill="#2563eb" stroke="#ffffff" strokeWidth="2.5" />
            <SvgText
              x="70"
              y="180"
              fontSize="11"
              fontWeight="bold"
              fill="#1e3a8a"
              textAnchor="middle"
            >
              Điểm đón
            </SvgText>

            {/* Destination Pin (Emerald) */}
            <Circle cx="310" cy="60" r="8" fill="#10b981" stroke="#ffffff" strokeWidth="2.5" />
            <SvgText
              x="310"
              y="42"
              fontSize="11"
              fontWeight="bold"
              fill="#065f46"
              textAnchor="middle"
            >
              Điểm đến
            </SvgText>
          </>
        ) : (
          <SvgText x="190" y="110" fontSize="13" fill="#9ca3af" textAnchor="middle">
            Chọn điểm đi và điểm đến để xem lộ trình
          </SvgText>
        )}
      </Svg>

      {/* Floating Info Pill */}
      {hasRoute && (
        <View style={styles.infoPill}>
          <Text style={styles.infoPillText}>
            {distanceKm ? `${distanceKm} km` : 'Lộ trình gợi ý'}
            {durationMinutes ? ` · ~${durationMinutes} phút` : ''}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    position: 'relative',
  },
  infoPill: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  infoPillText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#065f46',
  },
});
