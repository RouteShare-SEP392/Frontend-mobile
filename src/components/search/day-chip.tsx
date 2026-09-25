import React, { useCallback } from 'react';
import { Text, TouchableOpacity } from 'react-native';

interface Props {
  day: string;
  selected: boolean;
  onToggle: (day: string) => void;
}

export const DayChip = React.memo(function DayChip({ day, selected, onToggle }: Props) {
  const handlePress = useCallback(() => onToggle(day), [onToggle, day]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      className={`w-9 h-9 rounded-full items-center justify-center ${
        selected ? 'bg-emerald-600' : 'bg-white border border-gray-200'
      }`}
      hitSlop={4}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={day}
    >
      <Text className={`text-xs font-bold ${selected ? 'text-white' : 'text-gray-700'}`}>
        {day}
      </Text>
    </TouchableOpacity>
  );
});
