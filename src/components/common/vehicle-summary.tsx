import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';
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

/** One row: vehicle thumb, "<make> <model>", then type · plate · colour. */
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
  /** Optional element on the right, e.g. seats left. */
  trailing?: React.ReactNode;
}) {
  const name = label?.trim() || vehicleTypeLabel(type) || 'Xe đã đăng ký';
  const details = [vehicleTypeLabel(type), plate, color ? `Màu ${color}` : null]
    .filter(Boolean)
    .join(' · ');
  return (
    <View className="flex-row items-center">
      <VehicleThumb type={type} photoUrl={photoUrl} width={64} height={44} label={name} />
      <View className="ml-3 flex-1">
        <Text className="text-sm font-semibold text-ink" numberOfLines={1}>
          {name}
        </Text>
        {details ? (
          <Text className="mt-0.5 text-xs text-muted" numberOfLines={1}>
            {details}
          </Text>
        ) : null}
      </View>
      {trailing}
    </View>
  );
}
