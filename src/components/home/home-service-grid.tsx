import React from 'react';
import { View } from 'react-native';
import type { Href } from 'expo-router';
import type { UberTileName } from '@/components/ui/uber-tile-icon';
import { ServiceTile } from './service-tile';

interface Props {
  onNavigate: (href: Href) => void;
  isDriverApproved: boolean;
}

interface Service {
  key: string;
  label: string;
  href: Href;
  tile: UberTileName;
  tag?: string;
}

// Fixed list with Uber-style 3D isometric tiles.
const SERVICES: Service[] = [
  {
    key: 'search',
    label: 'Đi chung',
    href: '/search',
    tile: 'car',
    tag: 'Tiết kiệm',
  },
  {
    key: 'publish',
    label: 'Đăng chuyến',
    href: '/driver-onboarding',
    tile: 'publish',
  },
  {
    key: 'schedules',
    label: 'Chuyến định kỳ',
    href: '/recurring-trips',
    tile: 'calendar',
  },
  {
    key: 'wallet',
    label: 'Ví',
    href: '/wallet-detail',
    tile: 'wallet',
  },
];

export const HomeServiceGrid = React.memo(function HomeServiceGrid({
  onNavigate,
  isDriverApproved,
}: Props) {
  return (
    <View className="mx-5 mt-3 bg-surface rounded-2xl p-1.5 border border-neutral-100 flex-row">
      {SERVICES.map(({ key, ...service }) => (
        <ServiceTile
          key={key}
          {...service}
          href={key === 'publish' && isDriverApproved ? '/(tabs)/publish' : service.href}
          onNavigate={onNavigate}
        />
      ))}
    </View>
  );
});
