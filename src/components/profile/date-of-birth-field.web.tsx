import React from 'react';
import { View } from 'react-native';
import { Calendar } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { DATE_OF_BIRTH_MIN, dateToIsoDate } from '@/lib/profile-form';

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function DateOfBirthField({ value, onChange }: Props) {
  return (
    <View className="flex-row items-center bg-surface rounded-2xl border border-border px-4 py-3.5 shadow-sm">
      <Icon icon={Calendar} size="md" tone="muted" />
      <input
        type="date"
        aria-label="Chọn ngày sinh"
        value={value}
        min={DATE_OF_BIRTH_MIN}
        max={dateToIsoDate(new Date())}
        onChange={(event) => onChange(event.target.value)}
        style={{
          flex: 1,
          marginLeft: 12,
          border: 'none',
          outline: 'none',
          background: 'transparent',
          fontSize: 14,
          fontFamily: 'inherit',
        }}
      />
    </View>
  );
}
