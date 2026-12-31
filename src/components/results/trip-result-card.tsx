import { meetingModeLabel } from '@/lib/booking-point-policy';
import { WalkingIcon } from '@/components/common/walking-icon';
import React, { useCallback, useState } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { colors } from '@/theme/colors';
import { ChevronRight, Luggage, Car, Bike } from 'lucide-react-native';
import { BadgeCheck, Clock, Star } from '@/components/ui/solid-icons';
import { TripResult } from '@/types/trip-result';
import { walkingMinutes, pickupReadiness } from '@/lib/walking';
import { formatKm } from '@/lib/cost-estimate';
import { EstimatedFare } from '@/components/fare-breakdown/estimated-fare';
import { moneyLabel } from '@/lib/fare-breakdown';
import { luggageAllowedLabel } from '@/lib/luggage-label';
import { displayRating, ratingUnavailableLabel } from '@/lib/review-rules';
import { formatShortDay, isSameDay } from '@/lib/format-date';
import { Icon } from '@/components/ui/icon';
import { RecurringBadge } from '@/components/ui/primitives';
import { VehicleCard, vehicleTypeLabel } from '@/components/common/vehicle-summary';

interface Props {
  trip: TripResult;
  /** The date/time the passenger searched for — a different day is highlighted. */
  requestedAt: Date;
  now?: number;
  onOpen: (tripId: string) => void;
}

function accessText(meters?: number, km?: number) {
  if (meters != null) return meters.toLocaleString('vi-VN') + ' m';
  if (km == null) return 'Chưa rõ';
  return km < 0.005
    ? 'Tại điểm'
    : 'Đường thẳng ' + Math.round(km * 1000).toLocaleString('vi-VN') + ' m';
}

export const TripResultCard = React.memo(function TripResultCard({
  trip,
  requestedAt,
  now = Date.now(),
  onOpen,
}: Props) {
  const readiness = pickupReadiness(trip.departureAt, now, trip.pickupWalk);
  const handleOpen = useCallback(() => onOpen(trip.id), [onOpen, trip.id]);
  const { nearestPickup } = trip;
  const avatarUrl = trip.driver.avatarUrl;
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string>();
  const showAvatar = Boolean(avatarUrl && avatarUrl !== failedAvatarUrl);
  const mode = meetingModeLabel(trip.bookingPointPolicy);
  const rideMeters = trip.fareEstimate?.details?.distanceMeters;
  const ride =
    rideMeters != null
      ? rideMeters < 1000
        ? Math.round(rideMeters) + ' m'
        : formatKm(rideMeters / 1000).replace('.', ',')
      : '—';
  const access = accessText(trip.pickupWalk?.meters, nearestPickup.distanceKm);
  const exit = accessText(trip.dropoffWalk?.meters, trip.dropoffAccessDistanceKm);
  const accessMinutes = walkingMinutes(trip.pickupWalk);
  const exitMinutes = walkingMinutes(trip.dropoffWalk);
  const Vehicle = trip.vehicleType === 'MOTORBIKE' ? Bike : Car;
  const departure = new Date(trip.departureAt);
  const dayLabel = formatShortDay(departure);
  const dropoff = trip.match ? new Date(trip.match.plannedDropoffTime) : null;
  const dropoffTime =
    dropoff && Number.isFinite(dropoff.getTime())
      ? dropoff.toLocaleTimeString('vi-VN', {
          timeZone: 'Asia/Ho_Chi_Minh',
          hour: '2-digit',
          minute: '2-digit',
          hourCycle: 'h23',
        })
      : null;
  const isOtherDay = !isSameDay(departure, requestedAt);
  const driverRating = displayRating(trip.driver.rating, trip.driver.reviewCount);
  const luggageLabel = luggageAllowedLabel(trip.luggageAllowed);
  const fareLabel = trip.fareEstimate
    ? `. Tổng dự kiến: ${moneyLabel(trip.fareEstimate.payable)}`
    : '';

  return (
    <Pressable
      disabled={readiness.expired}
      onPress={handleOpen}
      className={`mb-3.5 rounded-2xl border bg-surface p-4 active:bg-surface-muted ${
        trip.isBestMatch ? 'border-primary-border' : 'border-border'
      }`}
      accessibilityRole="button"
      accessibilityLabel={`${trip.isBestMatch ? 'Phù hợp nhất. ' : ''}Chuyến của ${trip.driver.name}, đón ${trip.departureTime} ${dayLabel}, ${mode}${nearestPickup.label ? ', đón tại ' + nearestPickup.label : ''}, đến điểm đón ${access}${accessMinutes ? ' khoảng ' + accessMinutes + ' phút' : ''}, đi xe ${ride}${dropoffTime ? ', trả ' + dropoffTime : ''}, từ điểm trả ${exit}${exitMinutes ? ' khoảng ' + exitMinutes + ' phút' : ''}${fareLabel}`}
    >
      {/* Driver */}
      <View className="flex-row items-center">
        <View className="w-12 h-12 rounded-full bg-brand-50 items-center justify-center mr-3">
          {showAvatar && avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              className="h-12 w-12 rounded-full"
              onError={() => setFailedAvatarUrl(avatarUrl)}
            />
          ) : (
            <Text className="text-brand-900 font-bold text-base">{trip.driver.initials}</Text>
          )}
        </View>
        <View className="flex-1">
          <View className="flex-row items-center flex-wrap gap-y-1">
            <Text className="font-bold text-lg text-ink mr-1.5">{trip.driver.name}</Text>
            {trip.recurringTemplateId && <RecurringBadge className="mr-2" />}
            {trip.isBestMatch && (
              <View className="bg-accent px-2 py-0.5 rounded-full mr-2">
                <Text className="text-xs font-bold text-brand-900">Phù hợp nhất</Text>
              </View>
            )}
            {trip.driver.isVerified && (
              <BadgeCheck size={16} color={colors.info} fill={colors.infoSoft} />
            )}
          </View>
          <View className="flex-row items-center mt-0.5">
            {driverRating ? (
              <>
                <Icon icon={Star} size="xs" tone="star" filled />
                <Text className="text-xs font-bold text-ink ml-1">{driverRating}</Text>
                <Text className="text-xs text-muted ml-0.5">
                  ({trip.driver.reviewCount} đánh giá)
                </Text>
              </>
            ) : (
              <Text className="text-xs text-muted">
                {ratingUnavailableLabel(trip.driver.reviewCount)}
              </Text>
            )}
          </View>
        </View>
      </View>
      <View className="mt-3">
        <VehicleCard
          compact
          type={trip.vehicleType}
          photoUrl={trip.driver.vehiclePhotoUrl}
          label={trip.driver.vehicleName}
          details={[vehicleTypeLabel(trip.vehicleType), 'Còn ' + trip.availableSeats + ' chỗ']
            .filter(Boolean)
            .join(' · ')}
        />
      </View>
      <View className="mt-3 gap-1.5 rounded-xl bg-canvas px-3 py-2">
        <View className="flex-row items-center gap-2">
          <Clock size={14} color={colors.primary} />
          <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-x-2 gap-y-0.5">
            <Text className="font-bold text-ink">Đón {trip.departureTime}</Text>
            <Text className={isOtherDay ? 'text-amber-700' : 'text-muted'}>{dayLabel}</Text>
            {dropoffTime && dropoff && (
              <Text className="text-muted">
                {'Trả '}
                {dropoffTime}
                {!isSameDay(departure, dropoff) && ` · ${formatShortDay(dropoff)}`}
              </Text>
            )}
          </View>
        </View>
        <View className="flex-row items-center flex-wrap gap-2">
          <Text className="text-xs font-semibold text-brand-700">{mode}</Text>
          {!!trip.scheduledRestStops?.length && (
            <Text className="text-xs text-muted">· {trip.scheduledRestStops.length} điểm dừng</Text>
          )}
        </View>
        {nearestPickup.label && (
          <View className="gap-0.5">
            {trip.requestedPickupLabel && (
              <Text className="text-xs text-muted">Bạn chọn: {trip.requestedPickupLabel}</Text>
            )}
            <Text className="text-sm font-semibold text-ink">Đón tại: {nearestPickup.label}</Text>
            {trip.meetingDropoff && (
              <Text className="text-sm font-semibold text-ink">Trả tại: {trip.meetingDropoff}</Text>
            )}
          </View>
        )}
        <View className="flex-row flex-wrap items-start gap-2">
          {(
            [
              ['Đến điểm đón', access, WalkingIcon, accessMinutes],
              ['Đi xe', ride, Vehicle, null],
              ['Đến đích', exit, WalkingIcon, exitMinutes],
            ] as const
          ).map(([label, value, SegmentIcon, minutes], index) => (
            <View key={label} style={{ flexGrow: 1, flexBasis: 80, gap: 3 }}>
              <Text className="text-xs text-muted">{label}</Text>
              <View className="flex-row items-center gap-1">
                <SegmentIcon
                  size={16}
                  color={index === 1 ? colors.primary : colors.textSecondary}
                />
                <Text
                  style={{
                    flexShrink: 1,
                    fontWeight: '600',
                    color: index === 1 ? colors.primary : colors.text,
                  }}
                >
                  {value}
                </Text>
              </View>
              {minutes != null && <Text className="text-xs text-muted">~{minutes} phút</Text>}
            </View>
          ))}
        </View>
        {readiness.message && (
          <Text className="text-sm font-semibold text-danger">{readiness.message}</Text>
        )}
        {(trip.pickupWalk || trip.dropoffWalk) && (
          <Text className="text-xs text-muted">Thời gian đi bộ ước tính theo tuyến đường bộ</Text>
        )}
        {luggageLabel && (
          <View className="flex-row items-center gap-2">
            <Luggage size={14} color={colors.textMuted} />
            <Text className="text-xs text-muted">Hành lý: {luggageLabel}</Text>
          </View>
        )}
      </View>
      <View className="mt-3 gap-2">
        {trip.fareEstimate && <EstimatedFare {...trip.fareEstimate} compact />}
        <View className="ml-auto flex-row items-center gap-0.5">
          <Text className="text-sm font-bold text-brand-700">Xem chi tiết</Text>
          <ChevronRight size={16} color={colors.primaryDark} />
        </View>
      </View>
    </Pressable>
  );
});
