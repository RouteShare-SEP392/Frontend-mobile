import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Search } from '@/components/ui/solid-icons';
import { SAVED_PLACES, SavedPlace } from '@/constants/saved-places';
import { SavedPlaceChip } from './saved-place-chip';
import { Icon } from '@/components/ui/icon';
import { ArrowRight } from 'lucide-react-native';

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
    <View className="mx-5 -mt-8 rounded-3xl border border-primary-border bg-surface p-2 shadow-sm">
      <Pressable
        onPress={onPressSearch}
        className="min-h-[54px] flex-row items-center gap-3 rounded-2xl px-2 py-1 active:bg-selection-soft"
        accessibilityRole="search"
        accessibilityLabel="Bạn muốn đi đâu? Mở tìm chuyến"
      >
        <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary-soft">
          <Icon icon={Search} size="md" tone="primary" />
        </View>
        <Text className="flex-1 text-base font-bold text-ink">Bạn muốn đi đâu?</Text>
        <Icon icon={ArrowRight} size="sm" tone="primary" />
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
