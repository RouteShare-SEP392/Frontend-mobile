import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { vehicleTypeLabel } from '@/components/common/vehicle-summary';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { vehicleTile } from '@/lib/driver-kyc';
import { formatVnd } from '@/lib/cost-estimate';
import { formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';
import { BookingStatus } from '@/types';
import { Badge, RecurringBadge, TripRoleLabel } from '@/components/ui/primitives';
import type { PublishedTrip, PublishedTripStop } from '@/types/published-trip';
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

function driverStopLabel(stop: PublishedTripStop | undefined, fallback: string): string {
  const name = stop?.stopName?.trim();
  const address = stop?.stopAddress?.trim();
  if (!name) return address || fallback;
  if (!address || name.includes(',') || STREET_NUMBER.test(name) || name.length > 18) return name;

  const normalizedName = name.toLocaleLowerCase('vi');
  const [first, ...areas] = address.split(',').map((part) => part.trim());
  const normalizedFirst = first.toLocaleLowerCase('vi');
  const usefulArea = (normalizedFirst === normalizedName ? areas : [first, ...areas]).find(
    (part) => part && !CITY_SUFFIX.test(part) && !/^việt nam$/iu.test(part),
  );
  if (!usefulArea) return name;
  if (usefulArea.toLocaleLowerCase('vi').startsWith(normalizedName + ' ')) return usefulArea;
  return name + ', ' + usefulArea;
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
  const rawAmount = booking.fareAmount?.trim();
  const amount = rawAmount ? Number(rawAmount) : NaN;
  const fare =
    booking.fareFinalized && Number.isFinite(amount) && amount >= 0 ? formatVnd(amount) : null;
  const rebookRoute = booking.rebookRoute;
  return (
    <TripHistoryRow
      isDriver={false}
      recurring={booking.isRecurringTrip === true}
      vehicleType={booking.driver.vehicleType}
      originLabel={booking.originLabel}
      destinationLabel={booking.destinationLabel}
      date={pickupAt}
      onOpen={() => onOpen(booking.id)}
      onRebook={rebookRoute ? () => onRebook(rebookRoute) : undefined}
      outcome={
        fare && completed ? (
          <HistoryAmount fare={fare} />
        ) : (
          <BookingStatusBadge status={booking.status} compact />
        )
      }
    />
  );
}

export function DriverTripHistoryRow({
  trip,
  onOpen,
}: {
  trip: PublishedTrip;
  onOpen: (id: string) => void;
}) {
  const origin = trip.stops?.find((stop) => stop.stopType === 'ORIGIN');
  const destination = trip.stops?.find((stop) => stop.stopType === 'DESTINATION');
  const amount =
    trip.historyNetCollectedAmount == null ? NaN : Number(trip.historyNetCollectedAmount);
  const badge =
    trip.status === 'COMPLETED' ? 'Hoàn thành' : trip.status === 'CANCELLED' ? 'Đã hủy' : 'Hết hạn';
  return (
    <TripHistoryRow
      isDriver
      recurring={Boolean(trip.recurringTemplateId)}
      vehicleType={trip.vehicle?.vehicleType}
      originLabel={driverStopLabel(origin, 'Điểm xuất phát')}
      destinationLabel={driverStopLabel(destination, 'Điểm đến')}
      date={trip.actualStartedAt || trip.departureTime}
      onOpen={() => onOpen(trip.id)}
      outcome={
        Number.isFinite(amount) ? (
          <HistoryAmount fare={formatVnd(amount)} incoming={amount > 0} />
        ) : (
          <Badge
            label={badge}
            tone={trip.status === 'CANCELLED' ? 'danger' : 'neutral'}
            variant="outline"
          />
        )
      }
    />
  );
}

function HistoryAmount({ fare, incoming = false }: { fare: string; incoming?: boolean }) {
  return (
    <Text
      className={incoming ? 'text-base font-normal text-primary' : 'text-base font-normal text-ink'}
    >
      {incoming ? '+' : ''}
      {fare.replace(/ đ$/, '')}
      <Text className="underline">đ</Text>
    </Text>
  );
}

function TripHistoryRow({
  isDriver,
  recurring,
  vehicleType,
  originLabel,
  destinationLabel,
  date,
  onOpen,
  onRebook,
  outcome,
}: {
  isDriver: boolean;
  recurring: boolean;
  vehicleType?: string | null;
  originLabel: string;
  destinationLabel: string;
  date: string;
  onOpen: () => void;
  onRebook?: () => void;
  outcome: React.ReactNode;
}) {
  const origin = compactPlaceLabel(originLabel);
  const destination = compactPlaceLabel(destinationLabel);
  const { width, fontScale } = useWindowDimensions();
  const narrow = width / fontScale < 350;
  return (
    <View className="bg-surface" style={styles.item}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Mở chi tiết chuyến đi"
        onPress={onOpen}
        className="bg-surface active:bg-surface-muted"
      >
        <View style={[styles.heading, narrow && styles.narrowHeading]}>
          <View style={styles.tags}>
            <TripRoleLabel isDriver={isDriver} compact />
            {recurring && <RecurringBadge />}
          </View>
          <View style={[styles.outcome, narrow && styles.narrowOutcome]}>{outcome}</View>
        </View>
        <View style={styles.row}>
          <View style={styles.vehicleIcon}>
            <UberTileIcon
              name={vehicleTypeLabel(vehicleType) ? vehicleTile(vehicleType) : 'history'}
              size={VEHICLE_ICON_SIZE}
            />
          </View>
          <View style={styles.content}>
            <Text className="font-semibold text-ink" style={styles.place}>
              {isDriver ? origin : originWithoutSharedSuffix(origin, destination)}
            </Text>
            <Text className="font-semibold text-ink" style={styles.place}>
              → {destination}
            </Text>
            <Text className="mt-1 text-muted" style={styles.secondaryText}>
              {formatVietnamDisplayTimestamp(date)}
            </Text>
          </View>
        </View>
      </Pressable>
      {onRebook && (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Tìm chuyến mới với điểm đón và điểm trả này"
          onPress={onRebook}
          style={styles.rebook}
        >
          <Text className="text-base font-semibold text-primary">Đặt lại →</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { paddingHorizontal: 20, paddingVertical: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    columnGap: VEHICLE_GAP,
  },
  vehicleIcon: { marginTop: 11 },
  content: { flex: 1, minWidth: 0, gap: 3 },
  place: { fontSize: 16, lineHeight: 23 },
  secondaryText: { fontSize: 14, lineHeight: 20 },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 7,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flexShrink: 0,
    alignItems: 'center',
    gap: 6,
    maxWidth: '100%',
  },
  outcome: {
    flexShrink: 0,
    alignItems: 'flex-end',
    maxWidth: '100%',
    marginLeft: 'auto',
    gap: 2,
  },
  narrowHeading: { flexDirection: 'column', alignItems: 'stretch' },
  narrowOutcome: { marginLeft: 0, alignItems: 'flex-start' },
  rebook: {
    alignSelf: 'flex-start',
    marginLeft: VEHICLE_ICON_SIZE + VEHICLE_GAP,
    minHeight: 44,
    justifyContent: 'center',
  },
});
