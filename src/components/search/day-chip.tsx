import React, { useCallback } from 'react';
import { Text, Pressable } from 'react-native';

interface Props {
  day: string;
  selected: boolean;
  onToggle: (day: string) => void;
}

export const DayChip = React.memo(function DayChip({ day, selected, onToggle }: Props) {
  const handlePress = useCallback(() => onToggle(day), [onToggle, day]);

  return (
    <Pressable
      onPress={handlePress}
      className={`w-9 h-9 rounded-full items-center justify-center ${
        selected ? 'bg-accent' : 'bg-surface border border-neutral-200'
      }`}
      hitSlop={4}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={day}
    >
      <Text className={`text-xs font-bold ${selected ? 'text-on-accent' : 'text-ink'}`}>{day}</Text>
    </Pressable>
  );
});
