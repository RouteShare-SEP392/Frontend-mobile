import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { UberTileIcon, type UberTileName } from '@/components/ui/uber-tile-icon';

interface Props {
  id: string;
  label: string;
  tile: UberTileName;
  tag?: string;
  onPress: (id: string) => void;
}

export const ServiceTile = React.memo(function ServiceTile({
  id,
  label,
  tile,
  tag,
  onPress,
}: Props) {
  const handlePress = useCallback(() => onPress(id), [onPress, id]);

  return (
    <Pressable
      onPress={handlePress}
      className="flex-1 p-1"
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {({ pressed }) => (
        <>
          {/* Pressed tint comes from the Pressable: an `active:` class on this View would make
              NativeWind upgrade it to its own Pressable and swallow the tap. */}
          <View
            className={`rounded-xl items-center pt-1.5 pb-2 ${
              pressed ? 'bg-neutral-200' : 'bg-surface-muted'
            }`}
          >
            <UberTileIcon name={tile} size={52} />
            <Text
              className="text-[11px] font-semibold text-ink mt-0.5 text-center"
              numberOfLines={1}
            >
              {label}
            </Text>
          </View>
          {tag ? (
            <View className="absolute top-0 left-1/2 -ml-7 w-14 items-center bg-primary rounded-full py-0.5">
              <Text className="text-[9px] font-bold text-on-primary">{tag}</Text>
            </View>
          ) : null}
        </>
      )}
    </Pressable>
  );
});
