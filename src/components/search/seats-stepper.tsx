import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Minus, Plus, User } from 'lucide-react-native';
import { colors } from '@/theme/colors';

interface Props {
  seats: number;
  max: number;
  onDecrement: () => void;
  onIncrement: () => void;
}

export const SeatsStepper = React.memo(function SeatsStepper({
  seats,
  max,
  onDecrement,
  onIncrement,
}: Props) {
  const canDecrement = seats > 1;
  const canIncrement = seats < max;

  return (
    <View className="bg-canvas rounded-2xl px-4 py-2 mt-2.5 flex-row items-center">
      <User size={18} color={colors.primary} />
      <Text className="text-[15px] font-bold text-ink ml-2.5 flex-1">Số người</Text>

      <TouchableOpacity
        onPress={onDecrement}
        disabled={!canDecrement}
        className="w-9 h-9 rounded-full bg-white border border-gray-200 items-center justify-center"
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel="Giảm số người"
      >
        <Minus size={14} color={canDecrement ? colors.textBody : colors.borderStrong} />
      </TouchableOpacity>
      <Text className="text-[15px] font-bold text-ink w-8 text-center">{seats}</Text>
      <TouchableOpacity
        onPress={onIncrement}
        disabled={!canIncrement}
        className="w-9 h-9 rounded-full bg-white border border-gray-200 items-center justify-center"
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel="Tăng số người"
      >
        <Plus size={14} color={canIncrement ? colors.textBody : colors.borderStrong} />
      </TouchableOpacity>
    </View>
  );
});
