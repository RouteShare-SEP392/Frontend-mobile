import React from 'react';
import { View } from 'react-native';
import type { Href } from 'expo-router';
import type { UberTileName } from '@/components/ui/uber-tile-icon';
import { ServiceTile } from './service-tile';

interface Props {
  onNavigate: (href: Href) => void;
}

interface Service {
  key: string;
  label: string;
  href: Href;
  tile: UberTileName;
}

// Shortcuts that are NOT already in the tab bar (search box covers "Đi chung",
// the tab bar covers "Đăng chuyến" / "Tin nhắn"), with Uber-style 3D tiles.
const SERVICES: Service[] = [
  { key: 'recurring', label: 'Định kỳ', href: '/recurring-trips', tile: 'calendar' },
  { key: 'fixed', label: 'Lịch cố định', href: '/fixed-schedules', tile: 'repeat' },
  { key: 'history', label: 'Lịch sử', href: '/trip-history', tile: 'history' },
  { key: 'safety', label: 'An toàn', href: '/emergency-contacts', tile: 'shield' },
];

export const HomeServiceGrid = React.memo(function HomeServiceGrid({ onNavigate }: Props) {
  return (
    <View className="mx-5 mt-3 bg-surface rounded-2xl p-1.5 border border-neutral-100 flex-row">
      {SERVICES.map(({ key, ...service }) => (
        <ServiceTile key={key} {...service} onNavigate={onNavigate} />
      ))}
    </View>
  );
});
