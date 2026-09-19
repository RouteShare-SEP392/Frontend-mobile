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
  onChangeOrigin: (address: GeoAddress) => void;
  onChangeDestination: (address: GeoAddress) => void;
  onSwap: () => void;
  bias?: GeocodeBias | null;
}

/** Real Mapbox-backed origin/destination search — street names and POIs alike (e.g. "viện bảo tàng"). */
export function RouteAddressPicker({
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

  const active =
    activeField === 'origin'
      ? originSearch
      : activeField === 'destination'
        ? destinationSearch
        : null;

  const focusField = (field: 'origin' | 'destination') => {
    setActiveField(field);
    (field === 'origin' ? originSearch : destinationSearch).setQuery('');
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
  const blurField = (field: 'origin' | 'destination') => {
    setTimeout(() => {
      setActiveField((f) => (f === field ? null : f));
    }, 150);
  };

  return (
    <>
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

      {activeField && (active!.results.length > 0 || active!.loading || !!active!.errorMessage) ? (
        <View className="bg-white border border-gray-200 rounded-2xl mb-3 overflow-hidden shadow-sm">
          {active!.loading && (
            <View className="px-3.5 py-3 flex-row items-center">
              <ActivityIndicator size="small" color="#059669" />
              <Text className="ml-2 text-xs text-gray-400">Đang tìm...</Text>
            </View>
          )}
          {!active!.loading && active!.errorMessage && (
            <Text className="text-xs text-red-500 px-3.5 py-3">{active!.errorMessage}</Text>
          )}
          {!active!.loading &&
            !active!.errorMessage &&
            active!.results.map((result) => (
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
            ))}
        </View>
      ) : (
        <View className="mb-3" />
      )}
    </>
  );
}
