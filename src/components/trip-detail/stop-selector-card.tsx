import React from 'react';
import { View, Text } from 'react-native';
import { StopOption } from '@/hooks/use-trip-fare';
import { TripStop } from '@/types/trip';
import { StopOptionRow } from './stop-option-row';

interface Props {
  pickup: TripStop;
  dropoff: TripStop;
  pickupOptions: StopOption[];
  dropoffOptions: StopOption[];
  onSelectPickup: (stopId: string) => void;
  onSelectDropoff: (stopId: string) => void;
}

/**
 * Pickup / drop-off chosen among the driver's own stops. Each row shows the
 * per-seat price for that choice so the passenger can trade walking distance
 * for price.
 */
export const StopSelectorCard = React.memo(function StopSelectorCard({
  pickup,
  dropoff,
  pickupOptions,
  dropoffOptions,
  onSelectPickup,
  onSelectDropoff,
}: Props) {
  return (
    <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
      <Text className="text-[11px] uppercase font-bold text-gray-400 tracking-wider">
        Chọn điểm đón
      </Text>
      <Text className="text-[11px] text-gray-400 mt-0.5 mb-2.5">
        Các điểm dừng trên tuyến của tài xế · giá mỗi chỗ
      </Text>
      {pickupOptions.map((option) => (
        <StopOptionRow
          key={option.stop.id}
          option={option}
          selected={option.stop.id === pickup.id}
          kind="pickup"
          onSelect={onSelectPickup}
        />
      ))}

      <Text className="text-[11px] uppercase font-bold text-gray-400 tracking-wider mt-3 mb-2.5">
        Chọn điểm trả
      </Text>
      {dropoffOptions.map((option) => (
        <StopOptionRow
          key={option.stop.id}
          option={option}
          selected={option.stop.id === dropoff.id}
          kind="dropoff"
          onSelect={onSelectDropoff}
        />
      ))}
    </View>
  );
});
