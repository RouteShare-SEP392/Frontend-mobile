import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Briefcase, Clock, Home, MapPin } from 'lucide-react-native';
import { MapLocation } from '@/constants/map-locations';
import { LocationOptionIcon } from '@/hooks/use-location-search';

interface Props {
  title: string;
  subtitle?: string;
  icon: LocationOptionIcon;
  location: MapLocation;
  onSelect: (location: MapLocation) => void;
}

const ICON_COLOR = '#059669';

function OptionIcon({ icon }: { icon: LocationOptionIcon }) {
  if (icon === 'home') return <Home size={16} color={ICON_COLOR} />;
  if (icon === 'work') return <Briefcase size={16} color={ICON_COLOR} />;
  if (icon === 'recent') return <Clock size={16} color="#6b7280" />;
  return <MapPin size={16} color={ICON_COLOR} />;
}

export const LocationOptionRow = React.memo(function LocationOptionRow({
  title,
  subtitle,
  icon,
  location,
  onSelect,
}: Props) {
  const handlePress = useCallback(() => onSelect(location), [onSelect, location]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="flex-row items-center px-5 py-3 active:bg-gray-50"
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
    >
      <View className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center mr-3">
        <OptionIcon icon={icon} />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-semibold text-gray-900" numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text className="text-xs text-gray-400 mt-0.5" numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
});
