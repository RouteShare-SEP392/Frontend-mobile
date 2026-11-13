import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import type { Href } from 'expo-router';
import { UberTileIcon, type UberTileName } from '@/components/ui/uber-tile-icon';

interface Props {
  label: string;
  href: Href;
  tile: UberTileName;
  tag?: string;
  onNavigate: (href: Href) => void;
}

export const ServiceTile = React.memo(function ServiceTile({
  label,
  href,
  tile,
  tag,
  onNavigate,
}: Props) {
  const handlePress = useCallback(() => onNavigate(href), [onNavigate, href]);

  return (
    <Pressable
      onPress={handlePress}
      className="flex-1 p-1"
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View className="rounded-xl bg-surface-muted items-center pt-1.5 pb-2 active:bg-neutral-200">
        <UberTileIcon name={tile} size={52} />
        <Text className="text-[11px] font-semibold text-ink mt-0.5 text-center" numberOfLines={1}>
          {label}
        </Text>
      </View>
      {tag ? (
        <View className="absolute top-0 left-1/2 -ml-7 w-14 items-center bg-primary rounded-full py-0.5">
          <Text className="text-[9px] font-bold text-on-primary">{tag}</Text>
        </View>
      ) : null}
    </Pressable>
  );
});
