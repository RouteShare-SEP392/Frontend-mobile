import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { StopOption } from '@/hooks/use-trip-fare';
import { formatVnd } from '@/lib/cost-estimate';
import { TripStop } from '@/types/trip';
import { StopOptionRow } from './stop-option-row';
import { colors } from '@/theme/colors';

interface Props {
  pickup: TripStop;
  dropoff: TripStop;
  pricePerSeat: number;
  pickupOptions: StopOption[];
  dropoffOptions: StopOption[];
  onSelectPickup: (stopId: string) => void;
  onSelectDropoff: (stopId: string) => void;
}

type Section = 'pickup' | 'dropoff';

interface SummaryRowProps {
  label: string;
  stop: TripStop;
  dotClassName: string;
  expanded: boolean;
  onPress: () => void;
}

function SummaryRow({ label, stop, dotClassName, expanded, onPress }: SummaryRowProps) {
  const Chevron = expanded ? ChevronUp : ChevronDown;
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center py-3"
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      accessibilityLabel={`${label}: ${stop.label}, ${stop.time}. Bấm để đổi`}
    >
      <View className={`w-3 h-3 mr-3 ${dotClassName}`} />
      <View className="flex-1 mr-2">
        <Text className="text-xs font-bold text-muted">
          {label} · {stop.time}
        </Text>
        <Text className="text-sm font-bold text-ink mt-0.5" numberOfLines={1}>
          {stop.label}
        </Text>
      </View>
      <Text className="text-xs font-bold text-brand-700 mr-1">Đổi</Text>
      <Chevron size={16} color={colors.primaryDark} />
    </TouchableOpacity>
  );
}

/**
 * Pickup / drop-off among the driver's own stops, collapsed to one line each.
 * Tapping a line opens that list; each option shows its per-seat price.
 */
export const StopSelectorCard = React.memo(function StopSelectorCard({
  pickup,
  dropoff,
  pricePerSeat,
  pickupOptions,
  dropoffOptions,
  onSelectPickup,
  onSelectDropoff,
}: Props) {
  const [expanded, setExpanded] = useState<Section | null>(null);

  const togglePickup = useCallback(
    () => setExpanded((prev) => (prev === 'pickup' ? null : 'pickup')),
    [],
  );
  const toggleDropoff = useCallback(
    () => setExpanded((prev) => (prev === 'dropoff' ? null : 'dropoff')),
    [],
  );

  // Close the list once a stop is picked.
  const handleSelectPickup = useCallback(
    (stopId: string) => {
      onSelectPickup(stopId);
      setExpanded(null);
    },
    [onSelectPickup],
  );
  const handleSelectDropoff = useCallback(
    (stopId: string) => {
      onSelectDropoff(stopId);
      setExpanded(null);
    },
    [onSelectDropoff],
  );

  return (
    <View className="bg-white rounded-3xl px-5 pt-4 pb-3 border border-gray-100 shadow-sm mb-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-xs uppercase font-bold text-muted tracking-wider">
          Điểm đón & điểm trả
        </Text>
        <Text className="text-sm font-bold text-brand-700">{formatVnd(pricePerSeat)}/chỗ</Text>
      </View>
      <Text className="text-xs text-muted mt-0.5">
        Chọn trong các điểm dừng trên tuyến của tài xế — giá thay đổi theo điểm bạn chọn
      </Text>

      <SummaryRow
        label="Điểm đón"
        stop={pickup}
        dotClassName="rounded-full bg-brand-700"
        expanded={expanded === 'pickup'}
        onPress={togglePickup}
      />
      {expanded === 'pickup' &&
        pickupOptions.map((option) => (
          <StopOptionRow
            key={option.stop.id}
            option={option}
            selected={option.stop.id === pickup.id}
            kind="pickup"
            onSelect={handleSelectPickup}
          />
        ))}

      <View className="h-px bg-gray-100 ml-6" />

      <SummaryRow
        label="Điểm trả"
        stop={dropoff}
        dotClassName="rounded-sm bg-accent border border-brand-900"
        expanded={expanded === 'dropoff'}
        onPress={toggleDropoff}
      />
      {expanded === 'dropoff' &&
        dropoffOptions.map((option) => (
          <StopOptionRow
            key={option.stop.id}
            option={option}
            selected={option.stop.id === dropoff.id}
            kind="dropoff"
            onSelect={handleSelectDropoff}
          />
        ))}
    </View>
  );
});
