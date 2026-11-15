import React from 'react';
import { Bike, Car, Sparkles } from '@/components/ui/solid-icons';
import { Segmented, type SegmentedOption } from '@/components/ui/primitives';
import type { VehicleFilter } from '@/stores/use-search-store';

const OPTIONS: SegmentedOption<VehicleFilter>[] = [
  { value: 'ALL', label: 'Tất cả', icon: Sparkles },
  { value: 'CAR', label: 'Ô tô', icon: Car },
  { value: 'MOTORBIKE', label: 'Xe máy', icon: Bike },
];

interface Props {
  value: VehicleFilter;
  onChange: (value: VehicleFilter) => void;
}

/** "Loại xe" on the search form; Home's Ô tô / Xe máy tiles preselect it. */
export const VehicleTypePicker = React.memo(function VehicleTypePicker({ value, onChange }: Props) {
  return (
    <Segmented
      options={OPTIONS}
      value={value}
      onChange={onChange}
      accessibilityLabel="Loại xe"
      className="mt-2.5"
    />
  );
});
