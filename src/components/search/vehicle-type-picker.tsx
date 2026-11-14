import React from 'react';
import { View, Text, Pressable } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Bike, Car, Sparkles } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import type { VehicleFilter } from '@/stores/use-search-store';

const OPTIONS: { key: VehicleFilter; label: string; icon: LucideIcon }[] = [
  { key: 'ALL', label: 'Tất cả', icon: Sparkles },
  { key: 'CAR', label: 'Ô tô', icon: Car },
  { key: 'MOTORBIKE', label: 'Xe máy', icon: Bike },
];

interface Props {
  value: VehicleFilter;
  onChange: (value: VehicleFilter) => void;
}

/** Segmented "Loại xe" control on the search form; Home's Ô tô / Xe máy tiles preselect it. */
export const VehicleTypePicker = React.memo(function VehicleTypePicker({ value, onChange }: Props) {
  return (
    <View
      className="bg-surface-muted rounded-2xl p-1 mt-2.5 flex-row"
      accessibilityRole="radiogroup"
    >
      {OPTIONS.map(({ key, label, icon }) => {
        const active = value === key;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            className={`flex-1 flex-row items-center justify-center rounded-xl py-2.5 ${
              active ? 'bg-surface border border-neutral-200' : 'active:bg-neutral-100'
            }`}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Loại xe: ${label}`}
          >
            <Icon icon={icon} size="sm" tone={active ? 'primary' : 'muted'} />
            <Text
              className={`text-[13px] ml-1.5 ${active ? 'font-bold text-ink' : 'font-semibold text-muted'}`}
              numberOfLines={1}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});
