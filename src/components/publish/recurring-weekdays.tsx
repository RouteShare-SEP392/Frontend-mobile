import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { colors } from '@/theme/colors';
export function RecurringWeekdays({
  value,
  onChange,
  disabled = false,
}: {
  value: number[];
  onChange: (days: number[]) => void;
  disabled?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((label, day) => (
        <Pressable
          key={day}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: value.includes(day) }}
          accessibilityLabel={label}
          disabled={disabled}
          onPress={() =>
            onChange(value.includes(day) ? value.filter((d) => d !== day) : [...value, day])
          }
          style={{
            minWidth: 44,
            minHeight: 44,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: value.includes(day) ? colors.primary : colors.primarySoft,
          }}
        >
          <Text style={{ color: value.includes(day) ? colors.white : colors.primary }}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
