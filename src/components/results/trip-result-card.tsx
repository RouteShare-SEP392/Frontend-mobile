import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import React, { useCallback, useState } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { colors } from '@/theme/colors';
import { ChevronRight, Luggage, Tag } from 'lucide-react-native';
import { BadgeCheck, Clock, MapPin, Star } from '@/components/ui/solid-icons';
import { TripResult } from '@/types/trip-result';
import { formatKm, formatEstimatedVnd } from '@/lib/cost-estimate';
import { luggageAllowedLabel } from '@/lib/luggage-label';
import { displayRating, ratingUnavailableLabel } from '@/lib/review-rules';
import { formatShortDay, isSameDay } from '@/lib/format-date';
import { Icon } from '@/components/ui/icon';
import { RecurringBadge } from '@/components/ui/primitives';
import { VehicleThumb, vehicleTypeLabel } from '@/components/common/vehicle-summary';

interface Props {
  trip: TripResult;
  /** The date/time the passenger searched for — a different day is highlighted. */
  requestedAt: Date;
  onOpen: (tripId: string) => void;
}

/** Walking distance to the nearest pickup above which it is flagged as far. */
const FAR_KM = 2;

export const TripResultCard = React.memo(function TripResultCard({
  trip,
  requestedAt,
  onOpen,
}: Props) {
  const handleOpen = useCallback(() => onOpen(trip.id), [onOpen, trip.id]);
  const { nearestPickup } = trip;
  const avatarUrl = trip.driver.avatarUrl;
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string>();
  const showAvatar = Boolean(avatarUrl && avatarUrl !== failedAvatarUrl);
  const isFar = nearestPickup.distanceKm > FAR_KM;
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

  return (
    <Pressable
      onPress={handleOpen}
      className={`mb-3.5 rounded-2xl border bg-surface p-4 active:bg-surface-muted ${
        trip.isBestMatch ? 'border-primary-border' : 'border-border'
      }`}
      accessibilityRole="button"
      accessibilityLabel={`${trip.isBestMatch ? 'Phù hợp nhất. ' : ''}Chuyến của ${trip.driver.name}, khởi hành ${trip.departureTime} ${dayLabel}, đón gần bạn nhất tại ${nearestPickup.label}`}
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
          <View className="flex-row items-center mt-1.5">
            <VehicleThumb
              type={trip.vehicleType}
              photoUrl={trip.driver.vehiclePhotoUrl}
              width={34}
              height={24}
              label={trip.driver.vehicleName}
            />
            <Text className="text-xs text-muted ml-2 min-w-0 flex-1">
              {[trip.driver.vehicleName, vehicleTypeLabel(trip.vehicleType)]
                .filter(Boolean)
                .join(' · ')}{' '}
              · <Text className="text-brand-700 font-semibold">Còn {trip.availableSeats} chỗ</Text>
            </Text>
          </View>
        </View>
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
        <View className="flex-row items-center gap-2">
          <MapPin size={14} color={colors.primary} />
          <Text className="min-w-0 flex-1 text-xs text-muted">{nearestPickup.label}</Text>
          {nearestPickup.distanceKm > 0 && (
            <Text className={isFar ? 'text-xs text-amber-700' : 'text-xs text-muted'}>
              {formatKm(nearestPickup.distanceKm)}
            </Text>
          )}
        </View>
        {luggageLabel && (
          <View className="flex-row items-center gap-2">
            <Luggage size={14} color={colors.textMuted} />
            <Text className="text-xs text-muted">Hành lý: {luggageLabel}</Text>
          </View>
        )}
      </View>
      {!!trip.scheduledRestStops?.length && (
        <View className="mt-3 gap-1">
          <Text className="text-xs font-bold text-ink">
            Điểm nghỉ trong chặng · {trip.scheduledRestStops.length} điểm
          </Text>
          {trip.scheduledRestStops.map((stop, index) => (
            <View key={stop.id}>
              <Text className="text-xs text-ink">
                {index + 1}. {stop.stopName || stop.stopAddress}
              </Text>
              <Text className="text-xs text-muted">
                Đến{' '}
                {stop.plannedArrivalTime
                  ? formatVietnamTimestamp(stop.plannedArrivalTime)
                  : 'chưa có giờ'}
                {' · Rời '}
                {stop.plannedDepartureTime
                  ? formatVietnamTimestamp(stop.plannedDepartureTime)
                  : 'chưa có giờ'}
              </Text>
            </View>
          ))}
        </View>
      )}
      <View className="mt-3 flex-row flex-wrap items-end justify-between gap-2">
        {trip.fareEstimate && (
          <View className="gap-1">
            {trip.fareEstimate.discountPercent > 0 && (
              <View className="self-start flex-row items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1">
                <Tag size={12} color={colors.primary} />
                <Text className="text-xs font-semibold text-primary">
                  Khách quen · Giảm {trip.fareEstimate.discountPercent}%
                </Text>
              </View>
            )}
            <Text className="text-xs text-muted">Tạm tính cho {trip.fareEstimate.seats} ghế</Text>
            <View className="flex-row flex-wrap items-center gap-2">
              {trip.fareEstimate.discountPercent > 0 && (
                <Text className="text-xs text-muted line-through">
                  {formatEstimatedVnd(Number(trip.fareEstimate.original))}
                </Text>
              )}
              <Text className="font-bold text-brand-700">
                {formatEstimatedVnd(Number(trip.fareEstimate.payable))}
              </Text>
            </View>
          </View>
        )}
        <View className="ml-auto flex-row items-center gap-0.5">
          <Text className="text-sm font-bold text-brand-700">Xem chi tiết</Text>
          <ChevronRight size={16} color={colors.primaryDark} />
        </View>
      </View>
    </Pressable>
  );
});
