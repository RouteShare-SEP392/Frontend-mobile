import React, { useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  ActivityIndicator,
  type ListRenderItem,
} from 'react-native';
import { Map } from '@/components/ui/solid-icons';
import { MapLocation } from '@/constants/map-locations';
import { LocationPickerRow } from '@/hooks/use-location-search';
import { LocationOptionRow } from './location-option-row';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/icon';

interface Props {
  rows: LocationPickerRow[];
  loading: boolean;
  isTyping: boolean;
  isPartialQuery?: boolean;
  errorMessage?: string | null;
  onSelect: (location: MapLocation, placeId?: string) => void;
  onOpenMap: () => void;
}

function keyExtractor(row: LocationPickerRow) {
  return row.key;
}

/** Replaces the rest of the search form while an address field is being edited. */
export const LocationSuggestionList = React.memo(function LocationSuggestionList({
  rows,
  loading,
  isTyping,
  isPartialQuery = false,
  errorMessage,
  onSelect,
  onOpenMap,
}: Props) {
  const renderItem = useCallback<ListRenderItem<LocationPickerRow>>(
    ({ item }) =>
      item.type === 'header' ? (
        <Text className="px-5 pt-4 pb-1 text-xs uppercase font-bold text-muted tracking-wider">
          {item.title}
        </Text>
      ) : (
        <LocationOptionRow
          title={item.title}
          subtitle={item.subtitle}
          icon={item.icon}
          location={item.location}
          placeId={item.placeId}
          onSelect={onSelect}
        />
      ),
    [onSelect],
  );

  return (
    <FlatList
      data={rows}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      keyboardShouldPersistTaps="handled"
      className="flex-1 mt-2 bg-surface"
      ListHeaderComponent={
        <View>
          <Pressable
            onPress={onOpenMap}
            className="flex-row items-center px-5 py-3 border-b border-neutral-100 active:bg-surface-muted"
            accessibilityRole="button"
            accessibilityLabel="Chọn trên bản đồ"
          >
            <View className="w-9 h-9 rounded-full bg-primary-soft items-center justify-center mr-3">
              <Icon icon={Map} size="sm" tone="primary" />
            </View>
            <Text className="text-sm font-semibold text-primary">Chọn trên bản đồ</Text>
          </Pressable>
          {loading && (
            <View className="py-3 items-center">
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          )}
        </View>
      }
      ListEmptyComponent={
        errorMessage ? (
          <Text className="px-5 py-6 text-sm text-danger-strong text-center">{errorMessage}</Text>
        ) : isPartialQuery ? (
          <Text className="px-5 py-6 text-sm text-muted text-center">
            Nhập ít nhất 3 ký tự để tìm địa chỉ
          </Text>
        ) : isTyping && !loading ? (
          <Text className="px-5 py-6 text-sm text-muted text-center">Không tìm thấy địa chỉ</Text>
        ) : undefined
      }
      ListFooterComponent={
        <Text className="px-5 py-6 text-xs text-muted text-center leading-relaxed">
          Bấm chọn một gợi ý hoặc &quot;Chọn trên bản đồ&quot;. Chỉ gõ text không lưu địa chỉ. Chọn
          xong điểm đến sẽ quay lại biểu mẫu.
        </Text>
      }
    />
  );
});
