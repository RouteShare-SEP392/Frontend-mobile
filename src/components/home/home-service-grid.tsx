import React from 'react';
import { View } from 'react-native';
import { CalendarDays, Car, PlusCircle, Wallet, type LucideIcon } from 'lucide-react-native';
import type { Href } from 'expo-router';
import { ServiceTile } from './service-tile';
import { colors } from '@/theme/colors';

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
    iconColor: colors.primary,
    bgClassName: 'bg-brand-50',
  },
  {
    key: 'publish',
    label: 'Đăng chuyến',
    href: '/(tabs)/publish',
    Icon: PlusCircle,
    iconColor: colors.serviceOrange,
    bgClassName: 'bg-orange-50',
  },
  {
    key: 'schedules',
    label: 'Lịch cố định',
    href: '/fixed-schedules',
    Icon: CalendarDays,
    iconColor: colors.serviceBlue,
    bgClassName: 'bg-blue-50',
  },
  {
    key: 'wallet',
    label: 'Ví',
    href: '/wallet-detail',
    Icon: Wallet,
    iconColor: colors.serviceViolet,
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
