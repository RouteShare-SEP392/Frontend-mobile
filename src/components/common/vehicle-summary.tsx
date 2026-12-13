import React, { useState } from 'react';
import Svg, { Path, Circle } from 'react-native-svg';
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
}: {
  type?: string | null;
  photoUrl?: string | null;
  /** Omit to fill the parent's width. */
  width?: number;
  height: number;
  label?: string;
  bare?: boolean;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const showPhoto = Boolean(photoUrl && failed !== photoUrl);
  return (
    <View
      style={{ width: width ?? '100%', height }}
      className={`items-center justify-center overflow-hidden rounded-xl ${bare ? '' : 'bg-surface-muted'}`}
    >
      {showPhoto && photoUrl ? (
        <Image
          source={{ uri: photoUrl }}
          accessibilityLabel={label ? `Ảnh xe ${label}` : 'Ảnh xe'}
          style={{ width: width ?? '100%', height }}
          resizeMode="cover"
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
  compact = false,
  trailing,
}: {
  type?: string | null;
  label?: string | null;
  photoUrl?: string | null;
  details?: string | null;
  compact?: boolean;
  trailing?: React.ReactNode;
}) {
  const { width, fontScale } = useWindowDimensions();
  const small = compact || width / fontScale < 370;
  const name = label?.trim() || vehicleTypeLabel(type) || 'Chưa có thông tin xe';
  return (
    <View style={[styles.vehicleRow, small && styles.compact]}>
      <View
        pointerEvents="none"
        accessible={false}
        style={[styles.scenery, small && { width: '36%' }]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 184 76" preserveAspectRatio="xMaxYMax meet">
          <Path
            d="M0 76Q36 64 61 47T117 39Q146 46 184 11V76Z"
            fill={colors.primary}
            fillOpacity={0.05}
          />
          <Path
            d="M67 55V38H79V26H93V41H102V18H119V31H132V55Z"
            fill={colors.primary}
            fillOpacity={0.11}
          />
          <Path
            d="M83 31h6m-6 6h6m18-13h7m-7 6h7m-7 6h7m9 1h5"
            stroke={colors.primarySoft}
            strokeWidth={3}
          />
          <Path d="M15 76Q58 44 94 49T148 32L184 16V76Z" fill={colors.primary} fillOpacity={0.06} />
          <Path d="M46 76Q71 55 103 59T154 48L184 25V76Z" fill={colors.primary} fillOpacity={0.1} />
          <Path
            d="M48 80C78 46 155 78 143 47S169 29 191 6"
            stroke={colors.white}
            strokeWidth={10}
            fill="none"
          />
          <Path
            d="M48 80C78 46 155 78 143 47S169 29 191 6"
            stroke={colors.primary}
            strokeOpacity={0.45}
            strokeWidth={1.6}
            strokeDasharray="4 5"
            fill="none"
          />
          <Circle cx={144} cy={50} r={6} fill={colors.white} />
          <Circle cx={144} cy={50} r={3.5} fill={colors.primary} />
        </Svg>
      </View>

      <VehicleThumb
        type={type}
        photoUrl={photoUrl}
        width={small ? 48 : 72}
        height={small ? 36 : 54}
        label={name}
        bare
      />
      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
        <Text style={{ fontSize: compact ? 13 : 14, fontWeight: '600', color: colors.text }}>
          {name}
        </Text>
        {!!details && details !== name && (
          <Text style={{ fontSize: 12, color: colors.textSecondary }}>{details}</Text>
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
  scenery: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '51%',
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
