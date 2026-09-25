import React, { useCallback } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { Briefcase, Home } from 'lucide-react-native';
import { SavedPlace } from '@/constants/saved-places';
import { colors } from '@/theme/colors';

interface Props {
  place: SavedPlace;
  onSelect: (place: SavedPlace) => void;
}

export const SavedPlaceChip = React.memo(function SavedPlaceChip({ place, onSelect }: Props) {
  const handlePress = useCallback(() => onSelect(place), [onSelect, place]);
  const Icon = place.kind === 'home' ? Home : Briefcase;

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="flex-row items-center bg-white border border-gray-200 rounded-full px-3.5 h-9 mr-2 active:bg-canvas"
      accessibilityRole="button"
      accessibilityLabel={`Tìm chuyến đến ${place.name}`}
    >
      <Icon size={14} color={colors.primary} />
      <Text className="text-xs font-semibold text-ink ml-1.5">{place.name}</Text>
    </TouchableOpacity>
  );
});
