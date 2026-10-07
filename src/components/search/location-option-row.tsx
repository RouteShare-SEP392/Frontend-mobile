import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Briefcase, Clock, Home, MapPin } from 'lucide-react-native';
import { MapLocation } from '@/constants/map-locations';
import { LocationOptionIcon } from '@/hooks/use-location-search';
import { colors } from '@/theme/colors';

interface Props {
  title: string;
  subtitle?: string;
  icon: LocationOptionIcon;
  location: MapLocation;
  placeId?: string;
  onSelect: (location: MapLocation, placeId?: string) => void;
}

const ICON_COLOR = colors.primary;

function OptionIcon({ icon }: { icon: LocationOptionIcon }) {
  if (icon === 'home') return <Home size={16} color={ICON_COLOR} />;
  if (icon === 'work') return <Briefcase size={16} color={ICON_COLOR} />;
  if (icon === 'recent') return <Clock size={16} color={colors.textMuted} />;
  return <MapPin size={16} color={ICON_COLOR} />;
}

export const LocationOptionRow = React.memo(function LocationOptionRow({
  title,
  subtitle,
  icon,
  location,
  placeId,
  onSelect,
}: Props) {
  const handlePress = useCallback(() => onSelect(location, placeId), [onSelect, location, placeId]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="flex-row items-center px-5 py-3 active:bg-canvas"
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
    >
      <View className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center mr-3">
        <OptionIcon icon={icon} />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-semibold text-ink" numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
});
