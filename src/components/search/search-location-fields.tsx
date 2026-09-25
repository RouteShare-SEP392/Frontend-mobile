import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { ArrowUpDown } from 'lucide-react-native';
import { MapLocation } from '@/constants/map-locations';
import { LocationTarget } from '@/hooks/use-location-search';
import { colors } from '@/theme/colors';

interface Props {
  origin: MapLocation;
  destination: MapLocation;
  editingTarget: LocationTarget | null;
  query: string;
  onChangeQuery: (text: string) => void;
  onPressOrigin: () => void;
  onPressDestination: () => void;
  onSwap: () => void;
}

interface FieldProps {
  label: string;
  value: string;
  dotClassName: string;
  isEditing: boolean;
  query: string;
  onChangeQuery: (text: string) => void;
  onPress: () => void;
}

/** Shows the chosen place; while editing it becomes the search input. */
function LocationField({
  label,
  value,
  dotClassName,
  isEditing,
  query,
  onChangeQuery,
  onPress,
}: FieldProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isEditing}
      activeOpacity={0.7}
      className="flex-row items-center py-3"
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
    >
      <View className={`w-3 h-3 mr-3 ${dotClassName}`} />
      <View className="flex-1">
        <Text
          className={`text-xs uppercase font-bold tracking-wider ${
            isEditing ? 'text-brand-700' : 'text-muted'
          }`}
        >
          {label}
        </Text>
        {isEditing ? (
          <TextInput
            value={query}
            onChangeText={onChangeQuery}
            placeholder={value}
            placeholderTextColor={colors.textSubtle}
            autoFocus
            returnKeyType="search"
            className="text-[15px] font-bold text-ink mt-0.5 py-0"
            accessibilityLabel={label}
          />
        ) : (
          <Text className="text-[15px] font-bold text-ink mt-0.5" numberOfLines={1}>
            {value}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

export const SearchLocationFields = React.memo(function SearchLocationFields({
  origin,
  destination,
  editingTarget,
  query,
  onChangeQuery,
  onPressOrigin,
  onPressDestination,
  onSwap,
}: Props) {
  return (
    <View
      className={`rounded-2xl px-4 flex-row items-center ${
        editingTarget ? 'bg-white border border-brand-200' : 'bg-canvas'
      }`}
    >
      <View className="flex-1">
        <LocationField
          label="Điểm đón"
          value={origin.label}
          dotClassName="rounded-full bg-brand-700"
          isEditing={editingTarget === 'origin'}
          query={query}
          onChangeQuery={onChangeQuery}
          onPress={onPressOrigin}
        />
        <View className="h-px bg-gray-200 ml-6" />
        <LocationField
          label="Điểm đến"
          value={destination.label}
          dotClassName="rounded-sm bg-accent border border-brand-900"
          isEditing={editingTarget === 'destination'}
          query={query}
          onChangeQuery={onChangeQuery}
          onPress={onPressDestination}
        />
      </View>

      {!editingTarget && (
        <TouchableOpacity
          onPress={onSwap}
          className="w-11 h-11 rounded-full bg-white border border-gray-200 items-center justify-center ml-2 active:bg-gray-100"
          accessibilityRole="button"
          accessibilityLabel="Đổi điểm đón và điểm đến"
        >
          <ArrowUpDown size={16} color={colors.textBody} />
        </TouchableOpacity>
      )}
    </View>
  );
});
