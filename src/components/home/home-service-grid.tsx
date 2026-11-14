import React, { useCallback } from 'react';
import { View } from 'react-native';
import type { Href } from 'expo-router';
import type { UberTileName } from '@/components/ui/uber-tile-icon';
import type { VehicleFilter } from '@/stores/use-search-store';
import { ServiceTile } from './service-tile';

interface Props {
  onNavigate: (href: Href) => void;
  onSearchVehicle: (vehicle: VehicleFilter) => void;
}

type ServiceAction = { href: Href } | { vehicle: VehicleFilter };

type Service = {
  key: string;
  label: string;
  tile: UberTileName;
} & ServiceAction;

// Ô tô / Xe máy open the search form with that vehicle type preselected.
// Lịch sử and Lịch cố định stay reachable from Hồ sơ and Định kỳ.
const SERVICES: Service[] = [
  { key: 'car', label: 'Ô tô', tile: 'car', vehicle: 'CAR' },
  { key: 'motorbike', label: 'Xe máy', tile: 'bike', vehicle: 'MOTORBIKE' },
  { key: 'recurring', label: 'Định kỳ', tile: 'calendar', href: '/recurring-trips' },
  { key: 'safety', label: 'An toàn', tile: 'shield', href: '/emergency-contacts' },
];

const SERVICE_BY_KEY = new Map(SERVICES.map((s) => [s.key, s]));

export const HomeServiceGrid = React.memo(function HomeServiceGrid({
  onNavigate,
  onSearchVehicle,
}: Props) {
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
    <View className="mx-5 mt-3 bg-surface rounded-2xl p-1.5 border border-neutral-100 flex-row">
      {SERVICES.map(({ key, label, tile }) => (
        <ServiceTile key={key} id={key} label={label} tile={tile} onPress={handlePress} />
      ))}
    </View>
  );
});
