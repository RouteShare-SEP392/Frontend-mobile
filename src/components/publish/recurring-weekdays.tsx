import React from 'react';
import { ScrollView, Text, Pressable } from 'react-native';
import { Check } from 'lucide-react-native';
import { colors, semanticColors } from '@/theme/colors';
export function RecurringWeekdays({
  value,
  onChange,
  disabled = false,
  today,
}: {
  value: number[];
  onChange: (days: number[]) => void;
  disabled?: boolean;
  today?: number;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1, gap: 2 }}
    >
      {[1, 2, 3, 4, 5, 6, 0].map((day) => {
        const label = day === 0 ? 'CN' : `T${day + 1}`;
        const selected = value.includes(day);
        const selectedToday = day === today && selected;
        return (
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
              flex: 1,
              minWidth: 44,
              minHeight: today === undefined ? 44 : 56,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.white,
              borderWidth: 1,
              borderColor: selectedToday
                ? colors.warning
                : value.includes(day)
                  ? colors.primary
                  : colors.border,
            }}
          >
            <Text
              style={{
                color: selectedToday
                  ? semanticColors['warning-strong']
                  : value.includes(day)
                    ? colors.primary
                    : colors.textSecondary,
                fontWeight: value.includes(day) ? '700' : '400',
              }}
            >
              {label}
            </Text>
            {day === today && value.includes(day) && (
              <Check
                size={10}
                color={colors.primary}
                style={{ position: 'absolute', top: 3, right: 3 }}
              />
            )}
            {day === today && (
              <Text
                style={{
                  fontSize: 8,
                  fontWeight: '600',
                  color: selectedToday ? semanticColors['warning-strong'] : colors.textSecondary,
                  marginTop: 3,
                }}
              >
                Hôm nay
              </Text>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
