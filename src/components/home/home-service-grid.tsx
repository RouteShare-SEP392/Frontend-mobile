import React, { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Href } from 'expo-router';
import { CalendarDays, Car, CirclePlus, Wallet, type LucideIcon } from 'lucide-react-native';
import { Icon, type IconTone } from '@/components/ui/icon';
import type { VehicleFilter } from '@/stores/use-search-store';

interface Props {
  onNavigate: (href: Href) => void;
  onSearchVehicle: (vehicle: VehicleFilter) => void;
}

type ServiceAction = { href: Href } | { vehicle: VehicleFilter };

type Service = {
  key: string;
  label: string;
  icon: LucideIcon;
  tone: IconTone;
  /** Soft background class for the icon square. */
  bg: string;
} & ServiceAction;

// "Đi chung" opens search with every vehicle type; the rest jump straight to their screen.
const SERVICES: Service[] = [
  {
    key: 'ride',
    label: 'Đi chung',
    icon: Car,
    tone: 'primary',
    bg: 'bg-primary-soft',
    vehicle: 'ALL',
  },
  {
    key: 'publish',
    label: 'Đăng chuyến',
    icon: CirclePlus,
    tone: 'warning',
    bg: 'bg-warning-soft',
    href: '/(tabs)/publish',
  },
  {
    key: 'recurring',
    label: 'Chuyến định kỳ',
    icon: CalendarDays,
    tone: 'info',
    bg: 'bg-info-soft',
    href: '/recurring-trips',
  },
  {
    key: 'wallet',
    label: 'Ví',
    icon: Wallet,
    tone: 'service-violet',
    bg: 'bg-service-violet-soft',
    href: '/wallet-detail',
  },
];

const SERVICE_BY_KEY = new Map(SERVICES.map((s) => [s.key, s]));

const ServiceShortcut = React.memo(function ServiceShortcut({
  service,
  onPress,
}: {
  service: Service;
  onPress: (key: string) => void;
}) {
  const handlePress = useCallback(() => onPress(service.key), [onPress, service.key]);
  return (
    <Pressable
      onPress={handlePress}
      className="flex-1 items-center px-1"
      accessibilityRole="button"
      accessibilityLabel={service.label}
    >
      {({ pressed }) => (
        <>
          {/* Pressed tint comes from the Pressable: an `active:` class on this View would make
              NativeWind upgrade it to its own Pressable and swallow the tap. */}
          <View
            className={`h-14 w-14 items-center justify-center rounded-2xl ${service.bg} ${
              pressed ? 'opacity-70' : ''
            }`}
          >
            <Icon icon={service.icon} size="lg" tone={service.tone} />
          </View>
          <Text className="mt-2 text-center text-sm font-semibold text-ink" numberOfLines={2}>
            {service.label}
          </Text>
        </>
      )}
    </Pressable>
  );
});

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
    <View className="mx-5 mt-3 flex-row items-start rounded-3xl border border-neutral-100 bg-surface px-2 py-5">
      {SERVICES.map((service) => (
        <ServiceShortcut key={service.key} service={service} onPress={handlePress} />
      ))}
    </View>
  );
});
