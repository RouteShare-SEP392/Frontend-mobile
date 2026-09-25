import React from 'react';
import { View } from 'react-native';
import { CalendarDays, Car, PlusCircle, Wallet, type LucideIcon } from 'lucide-react-native';
import type { Href } from 'expo-router';
import { ServiceTile } from './service-tile';

interface Props {
  onNavigate: (href: Href) => void;
}

interface Service {
  key: string;
  label: string;
  href: Href;
  Icon: LucideIcon;
  iconColor: string;
  bgClassName: string;
}

// Fixed list with local icons — nothing to fetch.
const SERVICES: Service[] = [
  {
    key: 'search',
    label: 'Đi chung',
    href: '/search',
    Icon: Car,
    iconColor: '#059669',
    bgClassName: 'bg-emerald-50',
  },
  {
    key: 'publish',
    label: 'Đăng chuyến',
    href: '/(tabs)/publish',
    Icon: PlusCircle,
    iconColor: '#ea580c',
    bgClassName: 'bg-orange-50',
  },
  {
    key: 'schedules',
    label: 'Lịch cố định',
    href: '/fixed-schedules',
    Icon: CalendarDays,
    iconColor: '#2563eb',
    bgClassName: 'bg-blue-50',
  },
  {
    key: 'wallet',
    label: 'Ví',
    href: '/wallet-detail',
    Icon: Wallet,
    iconColor: '#7c3aed',
    bgClassName: 'bg-violet-50',
  },
];

export const HomeServiceGrid = React.memo(function HomeServiceGrid({ onNavigate }: Props) {
  return (
    <View className="mx-5 mt-4 bg-white rounded-3xl py-4 px-2 border border-gray-100 flex-row">
      {SERVICES.map(({ key, ...service }) => (
        <ServiceTile key={key} {...service} onNavigate={onNavigate} />
      ))}
    </View>
  );
});
