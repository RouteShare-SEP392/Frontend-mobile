import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

const MIN = 0;
const MAX = 60;
/** Common answers, one tap each; the stepper covers everything in between. */
const QUICK = [
  { years: 0, label: 'Dưới 1 năm' },
  { years: 1, label: '1 năm' },
  { years: 3, label: '3 năm' },
  { years: 5, label: '5 năm' },
  { years: 10, label: '10 năm' },
];

const yearsLabel = (years: number) => (years === 0 ? 'Dưới 1 năm' : `${years} năm`);

/**
 * Driving experience without the keyboard: a − / + stepper (0–60 years) plus quick picks.
 * `value` is the form's string ('' until the driver picks one).
 */
export function ExperiencePicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  /** Field label, shown on the same row as the compact stepper. */
  label?: string;
}) {
  const years = value.trim() === '' ? null : Number(value);
  const set = (next: number) => onChange(String(Math.min(MAX, Math.max(MIN, next))));

  const stepButton = (kind: 'minus' | 'plus') => {
    const disabled =
      kind === 'minus' ? years === null || years <= MIN : years !== null && years >= MAX;
    return (
      <Pressable
        onPress={() =>
          set(years === null ? (kind === 'plus' ? 1 : 0) : years + (kind === 'plus' ? 1 : -1))
        }
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={kind === 'plus' ? 'Tăng số năm kinh nghiệm' : 'Giảm số năm kinh nghiệm'}
        hitSlop={6}
        className={`h-8 w-8 items-center justify-center rounded-full ${
          disabled ? 'bg-surface-muted' : 'bg-primary-soft active:opacity-80'
        }`}
      >
        <Icon
          icon={kind === 'plus' ? Plus : Minus}
          size="sm"
          tone={disabled ? 'subtle' : 'primary'}
        />
      </Pressable>
    );
  };

  return (
    <View>
      <View className="flex-row items-center justify-between gap-3">
        {label ? <Text className="flex-1 text-xs font-bold text-ink">{label}</Text> : null}
        <View
          className="flex-row items-center rounded-full border border-border bg-canvas p-1"
          accessible={false}
        >
          {stepButton('minus')}
          <View
            className="w-24 items-center"
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel="Số năm kinh nghiệm lái xe"
            accessibilityValue={{ text: years === null ? 'Chưa chọn' : yearsLabel(years) }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={(e) =>
              set(
                years === null
                  ? e.nativeEvent.actionName === 'increment'
                    ? 1
                    : 0
                  : years + (e.nativeEvent.actionName === 'increment' ? 1 : -1),
              )
            }
          >
            <Text
              numberOfLines={1}
              className={`text-sm font-bold ${years === null ? 'font-medium text-subtle' : 'text-ink'}`}
            >
              {years === null ? 'Chọn số năm' : yearsLabel(years)}
            </Text>
          </View>
          {stepButton('plus')}
        </View>
      </View>

      <View className="mt-2 flex-row flex-wrap gap-1.5">
        {QUICK.map((q) => {
          const selected = years === q.years;
          return (
            <Pressable
              key={q.years}
              onPress={() => set(q.years)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              className={`min-h-8 justify-center rounded-full border px-3 ${
                selected ? 'border-primary bg-primary' : 'border-border bg-surface'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${selected ? 'text-on-primary' : 'text-ink'}`}
              >
                {q.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
