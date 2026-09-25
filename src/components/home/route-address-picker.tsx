import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ArrowUpDown, MapPin } from 'lucide-react-native';
import {
  useAddressAutocomplete,
  type GeocodeBias,
  type GeocodeResult,
} from '@/hooks/use-address-autocomplete';
import type { GeoAddress } from '@/types/trip';

type ActiveField = 'origin' | 'destination' | null;

interface RouteAddressPickerProps {
  origin: GeoAddress | null;
  destination: GeoAddress | null;
  onChangeOrigin: (address: GeoAddress) => void;
  onChangeDestination: (address: GeoAddress) => void;
  onSwap: () => void;
  bias?: GeocodeBias | null;
}

/** Real Mapbox/Goong-backed origin/destination search with Lazy Place Detail resolution */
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

  const selectResult = async (item: GeocodeResult) => {
    if (!active) return;
    const address = await active.resolveDetail(item);
    if (!address) return;

    if (activeField === 'origin') onChangeOrigin(address);
    if (activeField === 'destination') onChangeDestination(address);
    setActiveField(null);
  };

  const blurField = (field: 'origin' | 'destination') => {
    setTimeout(() => {
      setActiveField((f) => {
        if (active?.resolvingId) return f;
        return f === field ? null : f;
      });
    }, 250);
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
                placeholder="Nhập điểm đón (tối thiểu 3 ký tự)"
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
                placeholder="Nhập điểm đến (tối thiểu 3 ký tự)"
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

      {activeField &&
      (active!.results.length > 0 ||
        active!.loading ||
        active!.resolvingId ||
        !!active!.errorMessage) ? (
        <View className="bg-white border border-gray-200 rounded-2xl mb-3 overflow-hidden shadow-sm">
          {active!.loading && (
            <View className="px-3.5 py-3 flex-row items-center">
              <ActivityIndicator size="small" color="#059669" />
              <Text className="ml-2 text-xs text-gray-400">Đang tìm địa điểm...</Text>
            </View>
          )}
          {!active!.loading && active!.errorMessage && (
            <Text className="text-xs text-red-500 px-3.5 py-3">{active!.errorMessage}</Text>
          )}
          {!active!.loading &&
            !active!.errorMessage &&
            active!.results.map((result) => {
              const isResolving = active!.resolvingId === result.id;
              return (
                <TouchableOpacity
                  key={result.id}
                  disabled={!!active!.resolvingId}
                  onPress={() => selectResult(result)}
                  className="flex-row items-center px-3.5 py-3 border-b border-gray-100 active:bg-gray-50"
                  accessibilityRole="button"
                  accessibilityLabel={result.label}
                >
                  {isResolving ? (
                    <ActivityIndicator size="small" color="#059669" />
                  ) : (
                    <MapPin size={16} color="#9ca3af" />
                  )}
                  <View className="ml-2.5 flex-1">
                    <Text className="text-sm text-gray-800 font-medium" numberOfLines={1}>
                      {result.shortLabel || result.label}
                    </Text>
                    {result.shortLabel && result.shortLabel !== result.label && (
                      <Text className="text-[11px] text-gray-400 mt-0.5" numberOfLines={1}>
                        {result.label}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
        </View>
      ) : (
        <View className="mb-3" />
      )}
    </>
  );
}
