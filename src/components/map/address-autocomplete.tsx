import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { MapPin, Map } from 'lucide-react-native';

import { MapLocation } from '@/constants/map-locations';
import { usePlaceSearch, PlaceSuggestion } from '@/hooks/use-place-search';

interface Props {
  label: string;
  value: MapLocation;
  placeholder: string;
  pinColor?: string;
  onSelect: (location: MapLocation) => void;
  onOpenMapPicker?: () => void;
}

export function AddressAutocomplete({
  label,
  value,
  placeholder,
  pinColor = '#059669',
  onSelect,
  onOpenMapPicker,
}: Props) {
  const { query, setQuery, suggestions, loading, clearSuggestions } = usePlaceSearch();
  const [focused, setFocused] = useState(false);

  const handleFocus = () => {
    setFocused(true);
    setQuery(value.label);
  };

  const handleBlur = () => {
    setTimeout(() => {
      setFocused(false);
      clearSuggestions();
    }, 180);
  };

  const handleSelect = (place: PlaceSuggestion) => {
    onSelect({
      label: place.label,
      latitude: place.latitude,
      longitude: place.longitude,
    });
    setQuery(place.label);
    clearSuggestions();
    setFocused(false);
  };

  const showDropdown = focused && (loading || suggestions.length > 0 || query.trim().length >= 2);

  return (
    <View className="relative z-20">
      <View className="flex-row items-center justify-between">
        <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
          {label}
        </Text>
        {onOpenMapPicker && (
          <TouchableOpacity onPress={onOpenMapPicker} className="flex-row items-center py-0.5">
            <Map size={12} color="#059669" />
            <Text className="text-[10px] font-bold text-emerald-700 ml-1">Bản đồ</Text>
          </TouchableOpacity>
        )}
      </View>

      <TextInput
        value={focused ? query : value.label}
        onChangeText={setQuery}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        className="text-sm font-bold text-gray-900 mt-0.5 py-0"
      />

      {showDropdown && (
        <View className="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl border border-gray-200 shadow-lg max-h-52 z-50">
          {loading && (
            <View className="py-3 items-center">
              <ActivityIndicator size="small" color="#059669" />
            </View>
          )}

          {!loading && suggestions.length === 0 && query.trim().length >= 2 && (
            <Text className="text-xs text-gray-400 px-3 py-3">Không tìm thấy địa chỉ</Text>
          )}

          <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled>
            {suggestions.map((item) => (
              <TouchableOpacity
                key={item.placeId}
                onPress={() => handleSelect(item)}
                className="flex-row items-start px-3 py-2.5 border-b border-gray-50 active:bg-gray-50"
              >
                <MapPin size={14} color={pinColor} style={{ marginTop: 2 }} />
                <View className="flex-1 ml-2">
                  <Text className="text-xs font-bold text-gray-900" numberOfLines={2}>
                    {item.label}
                  </Text>
                  {(item.district || item.city) && (
                    <Text className="text-[10px] text-gray-400 mt-0.5" numberOfLines={1}>
                      {[item.district, item.city].filter(Boolean).join(' · ')}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
