import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';
interface Props {
  name: string;
  vehicleLabel?: string | null;
  vehiclePlate?: string | null;
  avatarUrl?: string | null;
  vehiclePhotoUrl?: string | null;
}
export function BookingDriverCard({
  name,
  vehicleLabel,
  vehiclePlate,
  avatarUrl,
  vehiclePhotoUrl,
}: Props) {
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const [failedVehicle, setFailedVehicle] = useState<string>();
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const vehicle = vehicleLabel || 'Xe đã đăng ký';
  return (
    <View style={styles.card}>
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
          <Text style={styles.vehicle}>{[vehicle, vehiclePlate].filter(Boolean).join(' · ')}</Text>
        </View>
      </View>
      {vehiclePhotoUrl && failedVehicle !== vehiclePhotoUrl ? (
        <Image
          source={{ uri: vehiclePhotoUrl }}
          accessibilityLabel={`Ảnh xe ${vehicle}`}
          style={styles.photo}
          resizeMode="cover"
          onError={() => setFailedVehicle(vehiclePhotoUrl)}
        />
      ) : (
        <Text style={styles.placeholder}>
          {vehiclePhotoUrl ? 'Chưa tải được ảnh xe' : 'Chưa có ảnh xe'}
        </Text>
      )}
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
  vehicle: { color: colors.textSecondary, fontSize: 12, lineHeight: 19, marginTop: 3 },
  photo: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginTop: 14,
    backgroundColor: colors.surfaceMuted,
  },
  placeholder: { color: colors.textSecondary, fontSize: 12, marginTop: 12 },
});
