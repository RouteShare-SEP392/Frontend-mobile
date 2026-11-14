import React, { useCallback } from 'react';
import { Text, Pressable } from 'react-native';
import { Briefcase, House } from '@/components/ui/solid-icons';
import { SavedPlace } from '@/constants/saved-places';
import { Icon } from '@/components/ui/icon';

interface Props {
  place: SavedPlace;
  onSelect: (place: SavedPlace) => void;
}

export const SavedPlaceChip = React.memo(function SavedPlaceChip({ place, onSelect }: Props) {
  const handlePress = useCallback(() => onSelect(place), [onSelect, place]);
  const PlaceIcon = place.kind === 'home' ? House : Briefcase;

  return (
    <Pressable
      onPress={handlePress}
      className="flex-row items-center bg-surface border border-neutral-200 rounded-full px-3.5 h-9 mr-2 active:bg-surface-muted"
      accessibilityRole="button"
      accessibilityLabel={`Tìm chuyến đến ${place.name}`}
    >
      <Icon icon={PlaceIcon} size="xs" tone="primary" />
      <Text className="text-xs font-semibold text-ink ml-1.5">{place.name}</Text>
    </Pressable>
  );
});
