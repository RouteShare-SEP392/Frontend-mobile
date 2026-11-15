import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Briefcase, Clock, House, MapPin } from '@/components/ui/solid-icons';
import { MapLocation } from '@/constants/map-locations';
import { LocationOptionIcon } from '@/hooks/use-location-search';
import { Icon } from '@/components/ui/icon';

interface Props {
  title: string;
  subtitle?: string;
  icon: LocationOptionIcon;
  location: MapLocation;
  placeId?: string;
  onSelect: (location: MapLocation, placeId?: string) => void;
}

function OptionIcon({ icon }: { icon: LocationOptionIcon }) {
  if (icon === 'home') return <Icon icon={House} size="sm" tone="primary" />;
  if (icon === 'work') return <Icon icon={Briefcase} size="sm" tone="primary" />;
  if (icon === 'recent') return <Icon icon={Clock} size="sm" tone="muted" />;
  return <Icon icon={MapPin} size="sm" tone="primary" />;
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
    <Pressable
      onPress={handlePress}
      className="flex-row items-center px-5 py-3 active:bg-surface-muted"
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
    >
      <View className="w-9 h-9 rounded-full bg-surface-muted items-center justify-center mr-3">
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
    </Pressable>
  );
});
