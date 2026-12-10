import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Pencil } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';

interface Props {
  routeLabel: string;
  originLabel?: string;
  destinationLabel?: string;
  whenLabel: string;
  onBack: () => void;
  onEdit: () => void;
}

/** Read-only summary of the search — editing happens on the search screen, like everywhere else. */
export function SearchSummaryBar({
  routeLabel,
  originLabel,
  destinationLabel,
  whenLabel,
  onBack,
  onEdit,
}: Props) {
  return (
    <View className="mx-4 mt-2 bg-surface rounded-2xl pl-1 pr-3 py-1.5 border border-neutral-200 shadow-md flex-row items-center">
      <Pressable
        onPress={onBack}
        className="w-11 h-11 items-center justify-center active:opacity-70"
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
      >
        <Icon icon={ChevronLeft} size="lg" tone="ink" />
      </Pressable>
      <Pressable
        onPress={onEdit}
        className="flex-1 flex-row items-center py-1"
        accessibilityRole="button"
        accessibilityLabel={`Sửa tìm kiếm: ${routeLabel}, ${whenLabel}`}
      >
        <View className="flex-1 mr-2">
          {originLabel && destinationLabel ? (
            <>
              <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                Từ: {originLabel}
              </Text>
              <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                Đến: {destinationLabel}
              </Text>
            </>
          ) : (
            <Text className="text-sm font-bold text-ink" numberOfLines={1}>
              {routeLabel}
            </Text>
          )}
          <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
            {whenLabel}
          </Text>
        </View>
        <Icon icon={Pencil} size="sm" tone="primary" />
      </Pressable>
    </View>
  );
}
