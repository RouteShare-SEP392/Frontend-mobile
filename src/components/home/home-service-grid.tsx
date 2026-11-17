import React, { useCallback } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import type { Href } from 'expo-router';
import { UberTileIcon, type UberTileName } from '@/components/ui/uber-tile-icon';
import type { VehicleFilter } from '@/stores/use-search-store';

interface Props {
  onNavigate: (href: Href) => void;
  onSearchVehicle: (vehicle: VehicleFilter) => void;
}

type ServiceAction = { href: Href } | { vehicle: VehicleFilter };

/**
 * Icon size that fills a quarter of the card on any phone width: screen minus the card's
 * side margins (mx-5) and padding (p-2), split in four, minus each tile's own inset (p-1 + px-1).
 */
function tileIconSize(screenWidth: number): number {
  const tileInner = (screenWidth - 40 - 16) / 4 - 16;
  // `fit` icons are cropped to their art (no floor shadow), so they can use the whole tile.
  return Math.round(Math.max(48, Math.min(88, tileInner * 0.92)));
}

type Service = {
  key: string;
  label: string;
  tile: UberTileName;
} & ServiceAction;

// "Đi chung" opens search with every vehicle type; the rest jump straight to their screen.
const SERVICES: Service[] = [
  { key: 'ride', label: 'Đi chung', tile: 'carpool', vehicle: 'ALL' },
  { key: 'publish', label: 'Đăng chuyến', tile: 'publish', href: '/(tabs)/publish' },
  { key: 'recurring', label: 'Định kỳ', tile: 'calendar', href: '/recurring-trips' },
  { key: 'wallet', label: 'Ví', tile: 'wallet', href: '/wallet-detail' },
];

const SERVICE_BY_KEY = new Map(SERVICES.map((s) => [s.key, s]));

const ServiceShortcut = React.memo(function ServiceShortcut({
  service,
  iconSize,
  onPress,
}: {
  service: Service;
  iconSize: number;
  onPress: (key: string) => void;
}) {
  const handlePress = useCallback(() => onPress(service.key), [onPress, service.key]);
  return (
    <Pressable
      onPress={handlePress}
      className="flex-1 items-center px-1 py-3"
      style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
      accessibilityRole="button"
      accessibilityLabel={service.label}
    >
      <View className="my-1">
        <UberTileIcon name={service.tile} size={iconSize} fit />
      </View>
      <Text className="mt-1.5 text-center text-[13px] font-semibold text-ink" numberOfLines={2}>
        {service.label}
      </Text>
    </Pressable>
  );
});

export const HomeServiceGrid = React.memo(function HomeServiceGrid({
  onNavigate,
  onSearchVehicle,
}: Props) {
  const { width } = useWindowDimensions();
  const iconSize = tileIconSize(width);
  const handlePress = useCallback(
    (key: string) => {
      const service = SERVICE_BY_KEY.get(key);
      if (!service) return;
      if ('vehicle' in service) onSearchVehicle(service.vehicle);
      else onNavigate(service.href);
    },
    [onNavigate, onSearchVehicle],
  );

  return (
    <View className="px-4 pt-3 pb-2 flex-row items-start">
      {SERVICES.map((service) => (
        <ServiceShortcut
          key={service.key}
          service={service}
          iconSize={iconSize}
          onPress={handlePress}
        />
      ))}
    </View>
  );
});
