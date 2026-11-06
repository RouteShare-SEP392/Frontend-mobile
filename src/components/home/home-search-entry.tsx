import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Search } from 'lucide-react-native';
import { SAVED_PLACES, SavedPlace } from '@/constants/saved-places';
import { SavedPlaceChip } from './saved-place-chip';
import { colors } from '@/theme/colors';

interface Props {
  onPressSearch: () => void;
  onSelectPlace: (place: SavedPlace) => void;
}

/**
 * Fake search box — a plain button, no input/autocomplete/map. The real form
 * lives on /search, so none of it loads until the user actually wants to search.
 */
export const HomeSearchEntry = React.memo(function HomeSearchEntry({
  onPressSearch,
  onSelectPlace,
}: Props) {
  return (
    <View className="mx-5 -mt-7 bg-white rounded-3xl p-3 border border-gray-100 shadow-md">
      <TouchableOpacity
        onPress={onPressSearch}
        activeOpacity={0.7}
        className="flex-row items-center bg-gray-100 rounded-2xl px-4 h-12"
        accessibilityRole="search"
        accessibilityLabel="Bạn muốn đi đâu? Mở tìm chuyến"
      >
        <Search size={18} color={colors.primary} />
        <Text className="text-[15px] font-semibold text-muted ml-2.5">Bạn muốn đi đâu?</Text>
      </TouchableOpacity>

      {SAVED_PLACES.length > 0 && (
        <View className="flex-row mt-2.5">
          {SAVED_PLACES.map((place) => (
            <SavedPlaceChip key={place.id} place={place} onSelect={onSelectPlace} />
          ))}
        </View>
      )}
    </View>
  );
});
