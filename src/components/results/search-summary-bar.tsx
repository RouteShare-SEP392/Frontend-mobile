import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ChevronLeft, Pencil } from 'lucide-react-native';
import { colors } from '@/theme/colors';

interface Props {
  routeLabel: string;
  whenLabel: string;
  onBack: () => void;
  onEdit: () => void;
}

/** Read-only summary of the search — editing happens on the search screen, like everywhere else. */
export function SearchSummaryBar({ routeLabel, whenLabel, onBack, onEdit }: Props) {
  return (
    <View className="mx-4 mt-2 bg-white rounded-2xl pl-1 pr-3 py-1.5 border border-gray-200 shadow-md flex-row items-center">
      <TouchableOpacity
        onPress={onBack}
        className="w-11 h-11 items-center justify-center"
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
      >
        <ChevronLeft size={22} color={colors.textStrong} />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onEdit}
        className="flex-1 flex-row items-center py-1"
        accessibilityRole="button"
        accessibilityLabel={`Sửa tìm kiếm: ${routeLabel}, ${whenLabel}`}
      >
        <View className="flex-1 mr-2">
          <Text className="text-sm font-bold text-ink" numberOfLines={1}>
            {routeLabel}
          </Text>
          <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
            {whenLabel}
          </Text>
        </View>
        <Pencil size={16} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
}
