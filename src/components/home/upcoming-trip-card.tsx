import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ChevronRight, Star } from 'lucide-react-native';
import { BookingStatus } from '@/types';
import { UpcomingTrip } from '@/hooks/use-home-summary';

interface Props {
  trip: UpcomingTrip;
  onPress: () => void;
}

const STATUS = {
  [BookingStatus.CONFIRMED]: { label: 'Đã xác nhận', className: 'bg-emerald-50 text-emerald-700' },
  [BookingStatus.PENDING]: { label: 'Chờ tài xế duyệt', className: 'bg-amber-50 text-amber-700' },
} as const;

export const UpcomingTripCard = React.memo(function UpcomingTripCard({ trip, onPress }: Props) {
  const status = STATUS[trip.status];

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="mx-5 mt-4 bg-white rounded-3xl p-4 border border-gray-100"
      accessibilityRole="button"
      accessibilityLabel={`Chuyến sắp tới ${trip.departureLabel}, ${trip.originLabel} đến ${trip.destinationLabel}, ${status.label}`}
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-[11px] uppercase font-bold text-gray-400 tracking-wider">
          Chuyến sắp tới
        </Text>
        <Text className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${status.className}`}>
          {status.label}
        </Text>
      </View>

      <Text className="text-base font-bold text-gray-900 mt-2">{trip.departureLabel}</Text>
      <Text className="text-sm text-gray-600 mt-0.5" numberOfLines={1}>
        {trip.originLabel} → {trip.destinationLabel}
      </Text>

      <View className="flex-row items-center mt-2.5 pt-2.5 border-t border-gray-100">
        <Text className="text-sm text-gray-700 flex-1">
          Tài xế: <Text className="font-semibold">{trip.driverName}</Text>
        </Text>
        <Star size={13} color="#f59e0b" fill="#f59e0b" />
        <Text className="text-xs font-semibold text-gray-700 ml-1 mr-1">{trip.driverRating}</Text>
        <ChevronRight size={16} color="#9ca3af" />
      </View>
    </TouchableOpacity>
  );
});
