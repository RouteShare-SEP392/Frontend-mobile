import React, { useState } from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Star } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { VehicleThumb, vehicleTypeLabel } from '@/components/common/vehicle-summary';
import type { TripDetailDriver } from '@/types/trip-detail';
interface Props {
  name: string;
  driverAction?: React.ReactNode;
  driverStats?: Pick<
    TripDetailDriver,
    'ratingAsDriver' | 'reviewCountAsDriver' | 'totalRidesAsDriver'
  > | null;
  showDriver?: boolean;
  vehicleLabel?: string | null;
  vehiclePlate?: string | null;
  luggageLabel?: string;
  avatarUrl?: string | null;
  vehiclePhotoUrl?: string | null;
  /** Chooses the fallback vehicle icon. */
  vehicleType?: string | null;
}
export function BookingDriverCard({
  name,
  driverAction,
  driverStats,
  showDriver = true,
  vehicleLabel,
  vehiclePlate,
  luggageLabel,
  avatarUrl,
  vehiclePhotoUrl,
  vehicleType,
}: Props) {
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const { width, fontScale } = useWindowDimensions();
  const compact = width / fontScale < 370;
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const typeLabel = vehicleTypeLabel(vehicleType);
  const vehicle = vehicleLabel?.trim() || typeLabel || 'Chưa có thông tin xe';
  const vehicleDetails = [typeLabel !== vehicle ? typeLabel : '', vehiclePlate]
    .filter(Boolean)
    .join(' · ');
  const reviewCount = driverStats?.reviewCountAsDriver;
  const rating = driverStats?.ratingAsDriver;
  const showRating = !!reviewCount && typeof rating === 'number' && Number.isFinite(rating);
  const tripCount = driverStats?.totalRidesAsDriver;
  const reviews =
    reviewCount == null ? null : reviewCount === 0 ? 'Chưa có đánh giá' : `${reviewCount} đánh giá`;
  const stats = [reviews, tripCount == null ? null : `${tripCount} chuyến`]
    .filter(Boolean)
    .join(' · ');
  return (
    <View style={[styles.card, styles.row]}>
      {showDriver ? (
        <>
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
        </>
      ) : null}
      <View style={styles.info}>
        {showDriver && (
          <>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{name}</Text>
              {showRating && (
                <View style={styles.statsRow}>
                  <Star size={12} color={colors.star} fill={colors.star} />
                  <Text style={styles.vehicleDetails}>{rating.toFixed(1)}</Text>
                </View>
              )}
              {driverAction}
            </View>
            {stats ? <Text style={styles.vehicleDetails}>{stats}</Text> : null}
          </>
        )}
        <Text style={[styles.vehicleName, showDriver && styles.vehicleRow]}>
          {vehicle}
        </Text>
        {vehicleDetails ? <Text style={styles.vehicleDetails}>{vehicleDetails}</Text> : null}
        {luggageLabel ? <Text style={styles.vehicleDetails}>Hành lý: {luggageLabel}</Text> : null}
      </View>
      <VehicleThumb
        type={vehicleType}
        photoUrl={vehiclePhotoUrl}
        width={compact ? 52 : 72}
        height={compact ? 36 : 48}
        label={vehicle}
      />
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
  info: { flex: 1, minWidth: 0 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  initials: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  initialsText: { color: colors.primary, fontWeight: '700', fontSize: 16 },
  nameRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 5 },
  name: { color: colors.text, fontWeight: '700', fontSize: 16 },
  vehicleRow: { marginTop: 6 },
  vehicleName: { color: colors.text, fontWeight: '600', fontSize: 14 },
  vehicleDetails: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
