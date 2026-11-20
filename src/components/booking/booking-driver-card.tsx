import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';
import { VehicleThumb, vehicleTypeLabel } from '@/components/common/vehicle-summary';
interface Props {
  name: string;
  driverAction?: React.ReactNode;
  showDriver?: boolean;
  vehicleLabel?: string | null;
  vehiclePlate?: string | null;
  avatarUrl?: string | null;
  vehiclePhotoUrl?: string | null;
  /** CAR_4_SEATS | CAR_7_SEATS | MOTORBIKE: picks the vehicle icon and "Xe 4–5 chỗ / 7 chỗ". */
  vehicleType?: string | null;
}
export function BookingDriverCard({
  name,
  driverAction,
  showDriver = true,
  vehicleLabel,
  vehiclePlate,
  avatarUrl,
  vehiclePhotoUrl,
  vehicleType,
}: Props) {
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const vehicle = vehicleLabel?.trim() || 'Xe đã đăng ký';
  const vehicleTypeName = vehicleTypeLabel(vehicleType);
  return (
    <View style={styles.card}>
      {showDriver ? (
        <View style={styles.row}>
          {avatarUrl && failedAvatar !== avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              accessibilityLabel={`Ảnh đại diện tài xế ${name}`}
              style={styles.avatar}
              onError={() => setFailedAvatar(avatarUrl)}
            />
          ) : (
            <View style={[styles.avatar, styles.initials]}>
              <Text style={styles.initialsText}>{initials}</Text>
            </View>
          )}
          <View style={styles.info}>
            <Text style={styles.caption}>Tài xế của bạn</Text>
            <Text style={styles.name}>{name}</Text>
          </View>
          {driverAction}
        </View>
      ) : null}
      <View style={[styles.row, showDriver && styles.vehicleRow]}>
        <View style={styles.info}>
          <Text style={styles.vehicleName}>{vehicle}</Text>
          {vehicleTypeName || vehiclePlate ? (
            <Text style={styles.vehicleDetails}>
              {vehicleTypeName}
              {vehicleTypeName && vehiclePlate ? ' · ' : ''}
              {vehiclePlate ? <Text style={styles.plate}>{vehiclePlate}</Text> : null}
            </Text>
          ) : null}
        </View>
        <VehicleThumb
          type={vehicleType}
          photoUrl={vehiclePhotoUrl}
          width={72}
          height={48}
          label={vehicle}
        />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1 },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  initials: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  initialsText: { color: colors.primary, fontWeight: '700', fontSize: 16 },
  caption: { color: colors.textSecondary, fontSize: 11 },
  name: { color: colors.text, fontWeight: '700', fontSize: 16, marginTop: 3 },
  vehicleRow: { marginTop: 12 },
  vehicleName: { color: colors.text, fontWeight: '600', fontSize: 14 },
  vehicleDetails: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  plate: { color: colors.text, fontWeight: '600' },
});
