import React from 'react';
import { Pressable, Text, View, TextInput } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { Icon } from '@/components/ui/icon';
import { colors } from '@/theme/colors';

const STEP = 500;

export function PublishCostFields({ wizard }: { wizard: ReturnType<typeof usePublishTrip> }) {
  const { costPerKm, editingTrip, isSubmitting, settings, setCostPerKm } = wizard;
  const min = settings?.minCostPerKm;
  const max = settings?.maxCostPerKm;
  const hasValue = Number.isFinite(costPerKm);
  const canUse = (value: number) =>
    min !== undefined &&
    max !== undefined &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max;
  const locked = editingTrip || isSubmitting;
  const options = [
    { icon: Minus, label: 'Giảm 500 đồng mỗi km', next: costPerKm - STEP },
    {
      icon: Plus,
      label: hasValue ? 'Tăng 500 đồng mỗi km' : 'Chọn mức chia sẻ tối thiểu',
      next: hasValue ? costPerKm + STEP : (min ?? NaN),
    },
  ];
  const renderStep = ({ icon, label, next }: (typeof options)[number]) => {
    const disabled = locked || !canUse(next);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={disabled}
        accessibilityState={{ disabled }}
        onPress={() => setCostPerKm(next)}
        className={`h-11 w-11 items-center justify-center rounded-full border ${disabled ? 'border-border opacity-50' : 'border-primary'}`}
      >
        <Icon icon={icon} size="md" tone={disabled ? 'muted' : 'primary'} />
      </Pressable>
    );
  };

  return (
    <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
      <Text className="text-lg font-bold text-ink">Mức chia sẻ mỗi km</Text>
      <View className="flex-row items-center gap-2">
        {!editingTrip && renderStep(options[0])}
        <View className="min-w-0 flex-1 items-center">
          <TextInput
            accessibilityLabel="Nhập đơn giá san sẻ mỗi km"
            placeholder="Nhập mức"
            placeholderTextColor={colors.textSecondary}
            keyboardType="number-pad"
            editable={!locked}
            selectTextOnFocus
            value={hasValue ? costPerKm.toLocaleString('vi-VN') : ''}
            onChangeText={(text) => {
              const digits = text.replace(/[^0-9]/g, '');
              setCostPerKm(digits ? Number(digits) : NaN);
            }}
            className="min-h-12 w-full text-center text-3xl font-bold tabular-nums text-primary"
          />
          <Text className="text-sm text-muted">đ/km</Text>
        </View>
        {!editingTrip && renderStep(options[1])}
      </View>
      {min !== undefined && max !== undefined && !editingTrip && (
        <Text className="self-start rounded-lg bg-surface-muted px-2 py-1 text-sm text-primary">
          Mức cho phép {min.toLocaleString('vi-VN')} – {max.toLocaleString('vi-VN')} đ/km
        </Text>
      )}
      {!editingTrip && (min === undefined || max === undefined) && (
        <Text className="text-sm text-muted">Chưa tải được khoảng đơn giá cho phép.</Text>
      )}
      {!editingTrip && min !== undefined && max !== undefined && !canUse(costPerKm) && (
        <Text className="text-sm text-danger">
          Chọn mức chia sẻ trong khoảng cho phép để tiếp tục.
        </Text>
      )}
      <Text className="text-sm text-muted">
        Khách đi cùng một đoạn sẽ chia nhau phần chi phí trên đoạn đó.
      </Text>
    </View>
  );
}
