// SRS #7 Home (Trip Search) — search entry, quick suggestions, services, upcoming booking.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Bell, CalendarClock, Car, MapPin, PlusCircle, Search, Wallet } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, SectionTitle } from '../../kit/primitives';
import { RECURRING_ROUTES, TRIPS } from '../../mock/data';
import { useGo, type PrototypeScreenId } from '../../navigation';

const SERVICES: { label: string; Icon: typeof Car; color: string; target: PrototypeScreenId }[] = [
  { label: 'Đi chung', Icon: Car, color: colors.primary, target: 'place-picker' },
  { label: 'Đăng chuyến', Icon: PlusCircle, color: colors.primary, target: 'create-trip' },
  {
    label: 'Lịch cố định',
    Icon: CalendarClock,
    color: colors.serviceBlue,
    target: 'recurring-routes',
  },
  { label: 'Ví', Icon: Wallet, color: colors.serviceViolet, target: 'wallet' },
];

export function HomeScreen() {
  const go = useGo();
  const upcoming = TRIPS[1];
  return (
    <ProtoScreen bare>
      <View className="flex-row items-center justify-between mb-4">
        <View>
          <Text className="text-sm text-muted">Chào buổi sáng,</Text>
          <Text className="text-2xl font-bold text-ink">Công Tâm</Text>
        </View>
        <Pressable
          onPress={() => go('notifications')}
          accessibilityRole="button"
          accessibilityLabel="Thông báo"
          className="w-11 h-11 rounded-full bg-white items-center justify-center"
        >
          <Bell size={20} color={colors.text} />
          <View className="absolute top-2.5 right-3 w-2 h-2 rounded-full bg-red-500" />
        </Pressable>
      </View>

      {/* Waymo-style rounded "Where to?" entry */}
      <Pressable
        onPress={() => go('place-picker')}
        accessibilityRole="search"
        className="bg-white rounded-3xl flex-row items-center px-5 min-h-[60px] border border-gray-100"
      >
        <Search size={22} color={colors.text} />
        <Text className="text-lg text-muted ml-3 flex-1">Bạn muốn đi đâu?</Text>
      </Pressable>

      <View className="flex-row mt-3">
        {RECURRING_ROUTES.map((route) => (
          <Pressable
            key={route.id}
            onPress={() => go('search-results')}
            className="flex-row items-center bg-white rounded-full px-4 min-h-[40px] mr-2 border border-gray-100"
          >
            <MapPin size={14} color={colors.primary} />
            <Text className="text-sm font-medium text-ink ml-1.5">{route.name}</Text>
          </Pressable>
        ))}
      </View>

      <View className="flex-row mt-5">
        {SERVICES.map(({ label, Icon, color, target }) => (
          <Pressable
            key={label}
            onPress={() => go(target)}
            className="flex-1 items-center"
            accessibilityRole="button"
          >
            <View className="w-14 h-14 rounded-2xl bg-white items-center justify-center border border-gray-100">
              <Icon size={24} color={color} />
            </View>
            <Text className="text-xs font-medium text-ink mt-1.5">{label}</Text>
          </Pressable>
        ))}
      </View>

      <SectionTitle title="Chuyến sắp tới" />
      <Pressable onPress={() => go('booking-detail')}>
        <Card>
          <View className="flex-row items-center justify-between">
            <Badge label="Đã xác nhận" />
            <Text className="text-xs text-muted">{upcoming.date}</Text>
          </View>
          <Text className="text-lg font-bold text-ink mt-2">
            {upcoming.departAt} · {upcoming.pickup}
          </Text>
          <Text className="text-sm text-muted">→ {upcoming.dropoff}</Text>
          <Text className="text-xs text-muted mt-2">
            Tài xế {upcoming.driver} · {upcoming.plate}
          </Text>
        </Card>
      </Pressable>

      <SectionTitle title="Gợi ý từ lịch cố định" />
      {RECURRING_ROUTES.map((route) => (
        <Pressable key={route.id} onPress={() => go('search-results')} className="mb-2">
          <Card className="flex-row items-center">
            <CalendarClock size={20} color={colors.serviceBlue} />
            <View className="flex-1 ml-3">
              <Text className="text-[15px] font-semibold text-ink">
                {route.from} → {route.to}
              </Text>
              <Text className="text-xs text-muted">
                {route.days} · {route.window}
              </Text>
            </View>
            <Text className="text-sm font-semibold text-brand-700">Tìm</Text>
          </Card>
        </Pressable>
      ))}
    </ProtoScreen>
  );
}
