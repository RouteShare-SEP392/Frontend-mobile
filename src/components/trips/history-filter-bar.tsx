import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { UberGlyph } from '@/components/ui/uber-glyph';
import type { HistoryOutcome } from '@/lib/my-trip-list';

export type HistoryRole = 'published' | 'booking';

const ROLE_CHIPS: { role: HistoryRole; label: string; glyph: 'driver' | 'account' }[] = [
  { role: 'published', label: 'Tài xế', glyph: 'driver' },
  { role: 'booking', label: 'Hành khách', glyph: 'account' },
];

const OUTCOME_CHIPS: { outcome: HistoryOutcome; label: string }[] = [
  { outcome: 'COMPLETED', label: 'Hoàn thành' },
  { outcome: 'CANCELLED', label: 'Đã hủy' },
  { outcome: 'EXPIRED', label: 'Hết hạn' },
];

function FilterChip({
  label,
  selected,
  onPress,
  glyph,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  glyph?: 'driver' | 'account';
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={
        'min-h-11 min-w-0 flex-1 flex-row items-center justify-center gap-1.5 rounded-full border px-1 py-2 ' +
        (selected ? 'border-primary bg-primary-soft' : 'border-border bg-surface')
      }
    >
      {glyph && <UberGlyph name={glyph} size={18} tone={selected ? 'primary' : 'muted'} />}
      <Text
        numberOfLines={1}
        textBreakStrategy="simple"
        className={
          'shrink text-center text-sm leading-5 ' +
          (selected ? 'font-semibold text-primary' : 'font-semibold text-ink')
        }
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface Props {
  role: HistoryRole | null;
  onRole: (role: HistoryRole) => void;
  outcome: HistoryOutcome | null;
  onOutcome: (outcome: HistoryOutcome) => void;
  onLayout: (height: number) => void;
}

/** Role and outcome filters for history. Tapping a selected chip clears it. */
export function HistoryFilterBar({ role, onRole, outcome, onOutcome, onLayout }: Props) {
  return (
    <View
      onLayout={({ nativeEvent }) => onLayout(nativeEvent.layout.height)}
      className="bg-surface"
    >
      <View className="flex-row items-stretch gap-2 px-5 pb-2 pt-3">
        {ROLE_CHIPS.map((chip) => (
          <FilterChip
            key={chip.role}
            label={chip.label}
            glyph={chip.glyph}
            selected={role === chip.role}
            onPress={() => onRole(chip.role)}
          />
        ))}
      </View>
      <View className="flex-row items-stretch gap-2 px-5 pb-3">
        {OUTCOME_CHIPS.map((chip) => (
          <FilterChip
            key={chip.outcome}
            label={chip.label}
            selected={outcome === chip.outcome}
            onPress={() => onOutcome(chip.outcome)}
          />
        ))}
      </View>
    </View>
  );
}
