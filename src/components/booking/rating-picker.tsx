import React from 'react';
import { View, Pressable } from 'react-native';
import { Star } from 'lucide-react-native';
import { colors } from '@/theme/colors';

interface Props {
  value: number;
  onChange?: (stars: number) => void;
  /** Display only (an already-given rating). */
  readOnly?: boolean;
  size?: number;
}

const STARS = [1, 2, 3, 4, 5];

export function RatingPicker({ value, onChange, readOnly = false, size = 32 }: Props) {
  return (
    <View className="flex-row justify-center">
      {STARS.map((n) => (
        <Pressable
          key={n}
          onPress={() => onChange?.(n)}
          disabled={readOnly}
          hitSlop={4}
          className={readOnly ? 'mx-1.5' : 'mx-0.5 min-h-11 min-w-11 items-center justify-center'}
          accessibilityRole="button"
          accessibilityLabel={`${n} sao`}
          accessibilityState={{ selected: n <= value }}
        >
          <Star
            size={size}
            color={n <= value ? colors.star : colors.borderStrong}
            fill={n <= value ? colors.star : 'transparent'}
          />
        </Pressable>
      ))}
    </View>
  );
}
