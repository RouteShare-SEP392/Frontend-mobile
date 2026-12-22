import React, { useState } from 'react';
import Svg, { Path, Circle, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { colors } from '@/theme/colors';
import { Image, Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { vehicleTile } from '@/lib/driver-kyc';

/** "Xe 4–5 chỗ" / "Xe 7 chỗ" / "Xe máy" for a vehicle type; empty when unknown. */
export function vehicleTypeLabel(type?: string | null): string {
  if (type === 'MOTORBIKE') return 'Xe máy';
  if (type === 'CAR_7_SEATS') return 'Xe 7 chỗ';
  if (type === 'CAR_4_SEATS') return 'Xe 4–5 chỗ';
  return '';
}

/**
 * The vehicle's photo when there is one (and it loads), otherwise the 3D tile for its type —
 * sedan for 4–5 seats, MPV for 7 seats, scooter for motorbikes — filling the same box.
 */
export function VehicleThumb({
  type,
  photoUrl,
  width,
  height,
  label,
  bare = false,
  fillHeight = false,
  resizeMode = 'cover',
}: {
  type?: string | null;
  photoUrl?: string | null;
  /** Omit to fill the parent's width. */
  width?: number;
  height: number;
  label?: string;
  bare?: boolean;
  fillHeight?: boolean;
  resizeMode?: 'contain' | 'cover';
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const showPhoto = Boolean(photoUrl && failed !== photoUrl);
  return (
    <View
      style={
        fillHeight && resizeMode === 'contain'
          ? StyleSheet.absoluteFill
          : { width: width ?? '100%', height: fillHeight ? '100%' : height }
      }
      className={`items-center justify-center overflow-hidden ${fillHeight ? '' : 'rounded-xl'} ${bare ? '' : 'bg-surface-muted'}`}
    >
      {showPhoto && photoUrl ? (
        <Image
          source={{ uri: photoUrl }}
          accessibilityLabel={label ? `Ảnh xe ${label}` : 'Ảnh xe'}
          style={{ width: '100%', height: '100%' }}
          resizeMode={resizeMode}
          onError={() => setFailed(photoUrl)}
        />
      ) : (
        <UberTileIcon
          name={vehicleTile(type)}
          size={width ? Math.min(width, height * 1.6) : height * 1.6}
          fit
        />
      )}
    </View>
  );
}

export function VehicleCard({
  type,
  label,
  photoUrl,
  details,
  photoRight = false,
  compact = false,
  trailing,
}: {
  type?: string | null;
  label?: string | null;
  photoUrl?: string | null;
  details?: string | null;
  photoRight?: boolean;
  compact?: boolean;
  trailing?: React.ReactNode;
}) {
  const { width, fontScale } = useWindowDimensions();
  const small = compact || width / fontScale < 370;
  const photoWidth = small ? 68 : 88;
  const photoHeight = small ? 56 : 70;
  const name = label?.trim() || vehicleTypeLabel(type) || 'Chưa có thông tin xe';
  return (
    <View
      style={[
        styles.vehicleRow,
        small && styles.compact,
        photoRight ? styles.previewRow : { minHeight: photoHeight, paddingLeft: photoWidth + 12 },
      ]}
    >
      <View
        pointerEvents="none"
        accessible={false}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="vehicleBackground" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={colors.primary} stopOpacity={0} />
              <Stop offset="55%" stopColor={colors.primary} stopOpacity={0.04} />
              <Stop
                offset="100%"
                stopColor={colors.primary}
                stopOpacity={photoRight ? 0.07 : 0.16}
              />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#vehicleBackground)" />
        </Svg>
      </View>
      <View
        pointerEvents="none"
        accessible={false}
        style={[
          styles.scenery,
          small && { width: '51%' },
          photoRight && { right: '24%', width: '50%' },
        ]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 184 76" preserveAspectRatio="none">
          <Path
            d="M0 76Q36 64 61 47T117 39Q146 46 184 11V76Z"
            fill={colors.primary}
            fillOpacity={0.05}
          />
          <Path
            d="M67 55V38H79V26H93V41H102V18H119V31H132V55Z"
            fill={colors.primary}
            fillOpacity={photoRight ? 0.18 : 0.11}
          />
          <Path
            d="M83 31h6m-6 6h6m18-13h7m-7 6h7m-7 6h7m9 1h5"
            stroke={colors.primarySoft}
            strokeWidth={3}
          />
          <Path d="M15 76Q58 44 94 49T148 32L184 16V76Z" fill={colors.primary} fillOpacity={0.06} />
          <Path d="M46 76Q71 55 103 59T154 48L184 25V76Z" fill={colors.primary} fillOpacity={0.1} />
          <Path
            d={
              photoRight
                ? 'M32 81C55 48 113 79 119 55S156 58 184 54'
                : 'M48 80C78 46 155 78 143 47S169 29 191 6'
            }
            stroke={colors.white}
            strokeWidth={10}
            fill="none"
          />
          <Path
            d={
              photoRight
                ? 'M32 81C55 48 113 79 119 55S156 58 184 54'
                : 'M48 80C78 46 155 78 143 47S169 29 191 6'
            }
            stroke={colors.primary}
            strokeOpacity={0.45}
            strokeWidth={1.6}
            strokeDasharray="4 5"
            fill="none"
          />
          {!photoRight && (
            <>
              <Circle cx={138} cy={54} r={10} fill={colors.white} />
              <Path
                d="M132 54l2-4h7l3 4v4h-12z"
                fill={colors.primary}
                stroke={colors.primary}
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
              <Path d="M135 51h5l1.5 2.5h-8z" fill={colors.primarySoft} />
              <Circle cx={134.5} cy={58.5} r={1.5} fill={colors.primary} />
              <Circle cx={141.5} cy={58.5} r={1.5} fill={colors.primary} />
            </>
          )}
        </Svg>
      </View>

      {photoRight && (
        <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="photoBlend" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="49%" stopColor={colors.white} stopOpacity={0} />
                <Stop offset="58%" stopColor={colors.white} stopOpacity={0.35} />
                <Stop offset="65%" stopColor={colors.white} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#photoBlend)" />
          </Svg>
        </View>
      )}
      <View style={photoRight ? styles.previewPhoto : [styles.photo, { width: photoWidth }]}>
        <VehicleThumb
          type={type}
          photoUrl={photoUrl}
          resizeMode={photoRight ? 'contain' : 'cover'}
          height={photoRight ? 72 : photoHeight}
          label={name}
          bare
          fillHeight
        />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 3, paddingVertical: photoRight ? 6 : 0 }}>
        <Text style={{ fontSize: compact ? 13 : 14, fontWeight: '600', color: colors.text }}>
          {name}
        </Text>
        {!!details && details !== name && (
          <Text style={{ fontSize: 12, color: photoRight ? colors.text : colors.textSecondary }}>
            {details}
          </Text>
        )}
        {trailing}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    padding: 10,
    paddingRight: '23%',
    backgroundColor: colors.primarySoft,
    borderRadius: 16,
    overflow: 'hidden',
  },
  previewRow: {
    flexDirection: 'row-reverse',
    minHeight: 80,
    paddingVertical: 0,
    paddingLeft: 14,
    paddingRight: 0,
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primaryBorder,
  },
  previewPhoto: { width: '36%', alignSelf: 'stretch', backgroundColor: colors.white },
  photo: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  scenery: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '62%',
  },
  compact: { padding: 8, paddingRight: '18%', gap: 9, borderRadius: 12 },
});

export function VehicleSummary({
  type,
  label,
  plate,
  color,
  photoUrl,
  trailing,
}: {
  type?: string | null;
  label?: string | null;
  plate?: string | null;
  color?: string | null;
  photoUrl?: string | null;
  /** Optional supporting element, e.g. seats left. */
  trailing?: React.ReactNode;
}) {
  const name = label?.trim() || vehicleTypeLabel(type) || 'Xe đã đăng ký';
  const details = [
    name === vehicleTypeLabel(type) ? null : vehicleTypeLabel(type),
    plate,
    color ? `Màu ${color}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <VehicleCard
      type={type}
      label={name}
      details={details}
      photoUrl={photoUrl}
      trailing={trailing}
    />
  );
}
