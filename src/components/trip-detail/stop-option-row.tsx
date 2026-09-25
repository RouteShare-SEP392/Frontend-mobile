import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { StopOption } from '@/hooks/use-trip-fare';
import { formatKm, formatVnd } from '@/lib/cost-estimate';

interface Props {
  option: StopOption;
  selected: boolean;
  /** "đón" / "trả" — used for the accessibility label and distance hint. */
  kind: 'pickup' | 'dropoff';
  onSelect: (stopId: string) => void;
}

/** Walking-ish distance above which the stop is flagged as far from the passenger's point. */
const FAR_KM = 2;

export const StopOptionRow = React.memo(function StopOptionRow({
  option,
  selected,
  kind,
  onSelect,
}: Props) {
  const { stop, distanceFromYouKm, pricePerSeat } = option;
  const handlePress = useCallback(() => onSelect(stop.id), [onSelect, stop.id]);
  const isFar = distanceFromYouKm > FAR_KM;
  const hint =
    kind === 'pickup'
      ? `Cách điểm đón của bạn ${formatKm(distanceFromYouKm)}`
      : `Cách điểm đến của bạn ${formatKm(distanceFromYouKm)}`;

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      className={`flex-row items-center rounded-2xl px-3 py-2.5 mb-2 border ${
        selected ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-gray-200'
      }`}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${kind === 'pickup' ? 'Đón' : 'Trả'} tại ${stop.label}, ${stop.time}, ${formatVnd(pricePerSeat)} mỗi chỗ`}
    >
      {/* Radio */}
      <View
        className={`w-5 h-5 rounded-full border-2 items-center justify-center mr-3 ${
          selected ? 'border-emerald-600' : 'border-gray-300'
        }`}
      >
        {selected && <View className="w-2.5 h-2.5 rounded-full bg-emerald-600" />}
      </View>

      <View className="flex-1 mr-2">
        <View className="flex-row items-center">
          <Text className="text-xs font-bold text-gray-500 mr-1.5">{stop.time}</Text>
          <Text className="flex-1 text-sm font-semibold text-gray-900" numberOfLines={1}>
            {stop.label}
          </Text>
        </View>
        <Text className={`text-[11px] mt-0.5 ${isFar ? 'text-amber-600' : 'text-gray-400'}`}>
          {hint}
        </Text>
      </View>

      <Text className={`text-sm font-bold ${selected ? 'text-emerald-700' : 'text-gray-700'}`}>
        {formatVnd(pricePerSeat)}
      </Text>
    </TouchableOpacity>
  );
});
