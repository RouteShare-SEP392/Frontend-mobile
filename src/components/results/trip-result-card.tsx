import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { BadgeCheck, Car, ChevronRight, Clock, MapPin, Star } from 'lucide-react-native';
import { TripResult } from '@/types/trip-result';
import { formatKm, formatVnd } from '@/lib/cost-estimate';
import { displayRating, ratingUnavailableLabel } from '@/lib/review-rules';
import { formatShortDay, isSameDay } from '@/lib/format-date';
import { colors } from '@/theme/colors';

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
  const isFar = nearestPickup.distanceKm > FAR_KM;
  const departure = new Date(trip.departureAt);
  const dayLabel = formatShortDay(departure);
  const isOtherDay = !isSameDay(departure, requestedAt);
  const driverRating = displayRating(trip.driver.rating, trip.driver.reviewCount);

  return (
    <TouchableOpacity
      onPress={handleOpen}
      activeOpacity={0.85}
      className="bg-white rounded-2xl p-4 mb-3.5 border border-gray-200"
      accessibilityRole="button"
      accessibilityLabel={`Chuyến của ${trip.driver.name}, khởi hành ${trip.departureTime} ${dayLabel}, đón gần bạn nhất tại ${nearestPickup.label}`}
    >
      {/* Driver */}
      <View className="flex-row items-center">
        <View className="w-12 h-12 rounded-full bg-brand-50 items-center justify-center mr-3">
          <Text className="text-brand-900 font-bold text-base">{trip.driver.initials}</Text>
        </View>
        <View className="flex-1">
          <View className="flex-row items-center flex-wrap">
            <Text className="font-bold text-lg text-ink mr-1.5">{trip.driver.name}</Text>
            {trip.recurringTemplateId && (
              <Text className="text-xs font-bold text-brand-700 mr-2">Định kỳ</Text>
            )}
            {trip.driver.isVerified && (
              <BadgeCheck size={16} color={colors.info} fill={colors.infoSoft} />
            )}
            {trip.isBestMatch && (
              <View className="bg-accent px-2 py-0.5 rounded-full ml-2">
                <Text className="text-xs font-bold text-brand-900">Phù hợp nhất</Text>
              </View>
            )}
          </View>
          <View className="flex-row items-center mt-0.5">
            {driverRating ? (
              <>
                <Star size={12} color={colors.star} fill={colors.star} />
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
          <View className="flex-row items-center mt-1">
            <Car size={13} color={colors.textMuted} />
            <Text className="text-xs text-muted ml-1.5">
              {trip.driver.vehicleName} ·{' '}
              <Text className="text-brand-700 font-semibold">
                Còn {trip.availableSeats} chỗ trên chặng này
              </Text>
            </Text>
          </View>
        </View>
      </View>

      {/* Departure + nearest pickup */}
      <View className="bg-canvas rounded-xl p-3 mt-3 flex-row">
        <View className="mr-4">
          <View className="flex-row items-center">
            <Clock size={12} color={colors.primary} />
            <Text className="text-xs text-muted font-semibold ml-1">Đón bạn dự kiến</Text>
          </View>
          <Text className="text-sm font-bold text-ink mt-0.5">
            {trip.departureTime}
            <Text className={isOtherDay ? 'text-amber-600' : 'text-ink'}> · {dayLabel}</Text>
          </Text>
          <Text className="text-xs text-muted">{trip.timeFlexibility}</Text>
        </View>
        <View className="flex-1">
          <View className="flex-row items-center">
            <MapPin size={12} color={colors.primary} />
            <Text className="text-xs text-muted font-semibold ml-1">Đón gần bạn nhất</Text>
          </View>
          <Text className="text-sm font-bold text-ink mt-0.5" numberOfLines={1}>
            {nearestPickup.label}
          </Text>
          <Text className={`text-xs ${isFar ? 'text-amber-600' : 'text-muted'}`}>
            {nearestPickup.time} · cách bạn {formatKm(nearestPickup.distanceKm)}
          </Text>
        </View>
      </View>

      {trip.match && (
        <Text className="text-sm text-ink mt-3">
          Trả bạn dự kiến: {formatVietnamTimestamp(trip.match.plannedDropoffTime)} ·{' '}
          {trip.dropoffPoint}
        </Text>
      )}

      {Boolean(trip.scheduledRestStops?.length) && (
        <View className="mt-3">
          <Text className="text-xs font-bold text-ink">
            Điểm nghỉ trong chặng · {trip.scheduledRestStops?.length} điểm
          </Text>
          {trip.scheduledRestStops?.map((stop, i) => (
            <View key={stop.id} className="mt-1">
              <Text className="text-xs text-ink">
                {i + 1}. {stop.stopName || stop.stopAddress}
              </Text>
              <Text className="text-xs text-muted">
                Đến{' '}
                {stop.plannedArrivalTime
                  ? formatVietnamTimestamp(stop.plannedArrivalTime)
                  : 'chưa có giờ'}{' '}
                · Rời{' '}
                {stop.plannedDepartureTime
                  ? formatVietnamTimestamp(stop.plannedDepartureTime)
                  : 'chưa có giờ'}
              </Text>
            </View>
          ))}
        </View>
      )}
      {trip.fareEstimate ? (
        <View className="mt-3 flex-row items-end justify-between">
          <View className="flex-1">
            <Text className="text-xs text-muted">Tạm tính cho {trip.fareEstimate.seats} ghế</Text>
            <View className="flex-row items-center flex-wrap gap-2">
              {trip.fareEstimate.discountPercent > 0 && (
                <Text className="text-muted line-through">
                  {formatVnd(Number(trip.fareEstimate.original))}
                </Text>
              )}
              <Text className="text-brand-700 font-bold">
                {formatVnd(Number(trip.fareEstimate.payable))}
              </Text>
            </View>
          </View>
          <ChevronRight size={18} color={colors.textSubtle} />
        </View>
      ) : (
        <View className="flex-row items-center justify-end mt-3">
          <Text className="text-sm font-bold text-brand-700 mr-0.5">Xem giá & chi tiết</Text>
          <ChevronRight size={16} color={colors.primaryDark} />
        </View>
      )}
    </TouchableOpacity>
  );
});
