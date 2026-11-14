import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Search } from '@/components/ui/solid-icons';
import { SAVED_PLACES, SavedPlace } from '@/constants/saved-places';
import { SavedPlaceChip } from './saved-place-chip';
import { Icon } from '@/components/ui/icon';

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
    <View className="mx-5 -mt-8 bg-surface rounded-2xl p-3 border border-neutral-100 shadow-sm">
      <Pressable
        onPress={onPressSearch}
        className="flex-row items-center bg-surface-muted rounded-full px-4 min-h-[46px] active:bg-neutral-200"
        accessibilityRole="search"
        accessibilityLabel="Bạn muốn đi đâu? Mở tìm chuyến"
      >
        <Icon icon={Search} size="md" tone="primary" />
        <Text className="text-[15px] font-semibold text-muted ml-2.5">Bạn muốn đi đâu?</Text>
      </Pressable>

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
