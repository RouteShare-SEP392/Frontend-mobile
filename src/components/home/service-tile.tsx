import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import type { Href } from 'expo-router';

interface Props {
  label: string;
  href: Href;
  Icon: LucideIcon;
  iconColor: string;
  bgClassName: string;
  onNavigate: (href: Href) => void;
}

export const ServiceTile = React.memo(function ServiceTile({
  label,
  href,
  Icon,
  iconColor,
  bgClassName,
  onNavigate,
}: Props) {
  const handlePress = useCallback(() => onNavigate(href), [onNavigate, href]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="flex-1 items-center py-1"
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View className={`w-14 h-14 rounded-2xl items-center justify-center ${bgClassName}`}>
        <Icon size={24} color={iconColor} />
      </View>
      <Text
        className="text-xs font-semibold text-ink mt-1.5 text-center leading-4 min-h-8"
        numberOfLines={2}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
});
