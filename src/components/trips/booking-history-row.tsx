import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { vehicleTypeLabel } from '@/components/common/vehicle-summary';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { vehicleTile } from '@/lib/driver-kyc';
import { moneyLabel } from '@/lib/fare-breakdown';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { BookingStatus } from '@/types';
import type { MyBooking } from '@/types/booking';
import { BookingStatusBadge } from './booking-status-badge';

const VEHICLE_ICON_SIZE = 45;
const VEHICLE_GAP = 12;
const CITY_SUFFIX = /^(?:thành phố\s+|tp\.?\s*)?(?:hồ chí minh|ho chi minh|hcm)$/iu;
const STREET_NUMBER = /^\d+[a-z]?(?:\/\d+[a-z]?)*\s+\p{L}/iu;

function compactPlaceLabel(label: string): string {
  const [first, ...area] = label.split(',').map((part) => part.trim());
  if (STREET_NUMBER.test(first)) return first;
  if (area.length && CITY_SUFFIX.test(area[area.length - 1])) {
    return [first, ...area.slice(0, -1)].join(', ');
  }
  return label;
}

function originWithoutSharedSuffix(origin: string, destination: string): string {
  const originParts = origin.split(',').map((part) => part.trim());
  const destinationParts = destination.split(',').map((part) => part.trim());
  const originalLength = originParts.length;
  while (
    originParts.length > 1 &&
    destinationParts.length > 1 &&
    originParts[originParts.length - 1].toLocaleLowerCase('vi') ===
      destinationParts[destinationParts.length - 1].toLocaleLowerCase('vi')
  ) {
    originParts.pop();
    destinationParts.pop();
  }
  return originParts.length < originalLength ? originParts.join(', ') : origin;
}

export function BookingHistoryRow({
  booking,
  onOpen,
  onRebook,
}: {
  booking: MyBooking;
  onOpen: (bookingId: string) => void;
  onRebook: (route: NonNullable<MyBooking['rebookRoute']>) => void;
}) {
  const completed = booking.status === BookingStatus.COMPLETED;
  const pickupAt = completed ? booking.boardedAt || booking.departureAt : booking.departureAt;
  const pickupLabel = formatVietnamTimestamp(pickupAt);
  const type = booking.driver.vehicleType;
  const amount = booking.fareAmount?.trim();
  const fare =
    booking.fareFinalized && amount && Number.isFinite(Number(amount)) && Number(amount) >= 0
      ? moneyLabel(amount)
      : null;
  const rebookRoute = booking.rebookRoute;
  const origin = compactPlaceLabel(booking.originLabel);
  const destination = compactPlaceLabel(booking.destinationLabel);

  return (
    <View className="bg-surface" style={styles.item}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Mở chi tiết chuyến đi"
        onPress={() => onOpen(booking.id)}
        className="bg-surface active:bg-surface-muted"
        style={styles.row}
      >
        <UberTileIcon
          name={vehicleTypeLabel(type) ? vehicleTile(type) : 'history'}
          size={VEHICLE_ICON_SIZE}
        />
        <View style={styles.content}>
          <View style={styles.heading}>
            <Text className="font-semibold text-ink" style={[styles.place, styles.origin]}>
              {originWithoutSharedSuffix(origin, destination)}
            </Text>
            <View style={styles.outcome}>
              {(!completed || !fare) && <BookingStatusBadge status={booking.status} compact />}
              {fare ? <Text className="text-base font-bold text-primary">{fare}</Text> : null}
            </View>
          </View>
          <Text className="font-semibold text-ink" style={styles.place}>
            → {destination}
          </Text>
          <Text className="mt-1 text-muted" style={styles.secondaryText}>
            {pickupLabel}
          </Text>
        </View>
      </Pressable>
      {rebookRoute ? (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Tìm chuyến mới với điểm đón và điểm trả này"
          onPress={() => onRebook(rebookRoute)}
          style={styles.rebook}
        >
          <Text className="text-base font-semibold text-primary">Đặt lại →</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { paddingHorizontal: 20, paddingVertical: 18 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    columnGap: VEHICLE_GAP,
  },
  content: { flex: 1, minWidth: 0, gap: 4 },
  place: { fontSize: 16, lineHeight: 24 },
  secondaryText: { fontSize: 14, lineHeight: 20 },
  heading: { flexDirection: 'row', alignItems: 'flex-start', columnGap: 12 },
  origin: { flex: 1, minWidth: 0 },
  outcome: {
    alignItems: 'flex-end',
    maxWidth: '46%',
    gap: 2,
  },
  rebook: {
    alignSelf: 'flex-start',
    marginLeft: VEHICLE_ICON_SIZE + VEHICLE_GAP,
    minHeight: 44,
    justifyContent: 'center',
  },
});
