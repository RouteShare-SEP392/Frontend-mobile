import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  type ListRenderItem,
} from 'react-native';
import { Map } from 'lucide-react-native';
import { MapLocation } from '@/constants/map-locations';
import { LocationPickerRow } from '@/hooks/use-location-search';
import { LocationOptionRow } from './location-option-row';
import { colors } from '@/theme/colors';

interface Props {
  rows: LocationPickerRow[];
  loading: boolean;
  isTyping: boolean;
  onSelect: (location: MapLocation) => void;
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
      className="flex-1 mt-2 bg-white"
      ListHeaderComponent={
        <View>
          <TouchableOpacity
            onPress={onOpenMap}
            className="flex-row items-center px-5 py-3 border-b border-gray-100 active:bg-canvas"
            accessibilityRole="button"
            accessibilityLabel="Chọn trên bản đồ"
          >
            <View className="w-9 h-9 rounded-full bg-brand-50 items-center justify-center mr-3">
              <Map size={16} color={colors.primary} />
            </View>
            <Text className="text-sm font-semibold text-brand-700">Chọn trên bản đồ</Text>
          </TouchableOpacity>
          {loading && (
            <View className="py-3 items-center">
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          )}
        </View>
      }
      ListEmptyComponent={
        isTyping && !loading ? (
          <Text className="px-5 py-6 text-sm text-muted text-center">Không tìm thấy địa chỉ</Text>
        ) : null
      }
    />
  );
});
