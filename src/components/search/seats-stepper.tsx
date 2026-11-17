import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { UserRound } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';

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
    <View className="bg-surface rounded-2xl border border-neutral-200 px-4 py-2.5 mt-3 flex-row items-center">
      <Icon icon={UserRound} size="md" tone="primary" />
      <Text className="text-[15px] font-bold text-ink ml-2.5 flex-1">Số người</Text>

      <Pressable
        onPress={onDecrement}
        disabled={!canDecrement}
        className="w-9 h-9 rounded-full bg-surface border border-neutral-200 items-center justify-center active:bg-neutral-100"
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel="Giảm số người"
      >
        <Icon icon={Minus} size="xs" tone={canDecrement ? 'ink' : 'subtle'} />
      </Pressable>
      <Text className="text-[15px] font-bold text-ink w-8 text-center">{seats}</Text>
      <Pressable
        onPress={onIncrement}
        disabled={!canIncrement}
        className="w-9 h-9 rounded-full bg-surface border border-neutral-200 items-center justify-center active:bg-neutral-100"
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel="Tăng số người"
      >
        <Icon icon={Plus} size="xs" tone={canIncrement ? 'ink' : 'subtle'} />
      </Pressable>
    </View>
  );
});
