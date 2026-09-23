import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ArrowUpDown, MapPin } from 'lucide-react-native';
import { useAddressAutocomplete } from '@/hooks/use-address-autocomplete';
import type { GeoAddress } from '@/types/trip';
import type { GeocodeBias } from '@/lib/mapbox';

type ActiveField = 'origin' | 'destination' | null;

interface RouteAddressPickerProps {
  origin: GeoAddress | null;
  destination: GeoAddress | null;
  onChangeOrigin: (address: GeoAddress | null) => void;
  onChangeDestination: (address: GeoAddress | null) => void;
  onSwap: () => void;
  bias?: GeocodeBias | null;
}

/** Real Mapbox-backed origin/destination search — street names and POIs alike (e.g. "viện bảo tàng"). */
export const RouteAddressPicker = React.memo(function RouteAddressPicker({
  origin,
  destination,
  onChangeOrigin,
  onChangeDestination,
  onSwap,
  bias,
}: RouteAddressPickerProps) {
  const [activeField, setActiveField] = useState<ActiveField>(null);
  const originSearch = useAddressAutocomplete(bias);
  const destinationSearch = useAddressAutocomplete(bias);

  const activeSearch =
    activeField === 'origin'
      ? originSearch
      : activeField === 'destination'
        ? destinationSearch
        : null;

  const showDropdown = Boolean(
    activeSearch &&
    (activeSearch.results.length > 0 || activeSearch.loading || activeSearch.errorMessage),
  );

  const focusField = (field: 'origin' | 'destination') => {
    setActiveField(field);
    const current = field === 'origin' ? origin : destination;
    (field === 'origin' ? originSearch : destinationSearch).setQuery(current?.label ?? '');
  };

  const selectResult = (address: GeoAddress) => {
    if (activeField === 'origin') onChangeOrigin(address);
    if (activeField === 'destination') onChangeDestination(address);
    setActiveField(null);
  };

  // Blurring the TextInput (which happens the instant a suggestion row is
  // tapped, before that row's onPress fires) must not remove the dropdown
  // out from under the tap — delay the close just long enough for the tap
  // to land, same fix needed on both native and web (mousedown fires the
  // blur before the click event that would trigger onPress).
  //
  // If the user typed something without tapping a suggestion, the typed
  // text was never geocoded — clear the stale selection instead of
  // silently keeping the old address behind newly-typed text.
  const blurField = (field: 'origin' | 'destination') => {
    setTimeout(() => {
      setActiveField((f) => {
        if (f !== field) return f;
        const search = field === 'origin' ? originSearch : destinationSearch;
        const current = field === 'origin' ? origin : destination;
        if (search.query !== (current?.label ?? '')) {
          (field === 'origin' ? onChangeOrigin : onChangeDestination)(null);
        }
        return null;
      });
    }, 150);
  };

  return (
    <View>
      <View className="bg-white rounded-2xl p-3.5 border border-gray-200/80 mb-1">
        <View className="flex-row items-start">
          <View className="items-center mr-3 pt-1">
            <View className="w-3 h-3 rounded-full bg-emerald-600" />
            <View className="w-0.5 h-8 bg-gray-200 my-1" />
            <View className="w-3 h-3 rounded-sm bg-orange-500" />
          </View>

          <View className="flex-1">
            <View className="pb-2 border-b border-gray-100">
              <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                Điểm đón
              </Text>
              <TextInput
                value={activeField === 'origin' ? originSearch.query : (origin?.label ?? '')}
                onChangeText={originSearch.setQuery}
                onFocus={() => focusField('origin')}
                onBlur={() => blurField('origin')}
                placeholder="Nhập điểm đón"
                placeholderTextColor="#9ca3af"
                className="text-sm font-bold text-gray-900 mt-0.5 py-0"
                accessibilityRole="search"
                accessibilityLabel="Điểm đón"
              />
            </View>

            <View className="pt-2">
              <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                Điểm đến
              </Text>
              <TextInput
                value={
                  activeField === 'destination'
                    ? destinationSearch.query
                    : (destination?.label ?? '')
                }
                onChangeText={destinationSearch.setQuery}
                onFocus={() => focusField('destination')}
                onBlur={() => blurField('destination')}
                placeholder="Nhập điểm đến"
                placeholderTextColor="#9ca3af"
                className="text-sm font-bold text-gray-900 mt-0.5 py-0"
                accessibilityRole="search"
                accessibilityLabel="Điểm đến"
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={onSwap}
            className="w-9 h-9 rounded-full bg-gray-50 border border-gray-200 items-center justify-center self-center ml-2 active:bg-gray-100"
            accessibilityRole="button"
            accessibilityLabel="Đổi điểm đón và điểm đến"
          >
            <ArrowUpDown size={15} color="#4b5563" />
          </TouchableOpacity>
        </View>
      </View>

      {showDropdown && activeSearch ? (
        <View className="bg-white border border-gray-200 rounded-2xl mb-3 overflow-hidden shadow-sm">
          {activeSearch.loading ? (
            <View className="px-3.5 py-3 flex-row items-center">
              <ActivityIndicator size="small" color="#059669" />
              <Text className="ml-2 text-xs text-gray-400">Đang tìm...</Text>
            </View>
          ) : activeSearch.errorMessage ? (
            <Text className="text-xs text-red-500 px-3.5 py-3">{activeSearch.errorMessage}</Text>
          ) : (
            activeSearch.results.map((result) => (
              <TouchableOpacity
                key={result.id}
                onPress={() =>
                  selectResult({
                    label: result.label,
                    latitude: result.latitude,
                    longitude: result.longitude,
                  })
                }
                className="flex-row items-center px-3.5 py-3 border-b border-gray-100 active:bg-gray-50"
                accessibilityRole="button"
                accessibilityLabel={result.label}
              >
                <MapPin size={16} color="#9ca3af" />
                <Text className="ml-2.5 flex-1 text-sm text-gray-700" numberOfLines={2}>
                  {result.label}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      ) : (
        <View className="mb-3" />
      )}
    </View>
  );
});
