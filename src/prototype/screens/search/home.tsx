// SRS #7 Home (Trip Search) — layout adapted from Grab Home on Mobbin:
// coloured header with search pill + avatar, service icon grid, quick-info cards.
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bell,
  CalendarClock,
  Car,
  History,
  PlusCircle,
  Repeat,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

import { MockBanner } from '../../kit/layout';
import { Avatar, Badge, Card, SectionTitle } from '../../kit/primitives';
import { ME, RECURRING_ROUTES, TRIPS } from '../../mock/data';
import { useGo, type PrototypeScreenId } from '../../navigation';

const SERVICES: { label: string; icon: typeof Car; target: PrototypeScreenId; tag?: string }[] = [
  { label: 'Đi chung', icon: Car, target: 'place-picker', tag: 'Tiết kiệm' },
  { label: 'Đăng chuyến', icon: PlusCircle, target: 'create-trip' },
  { label: 'Lịch cố định', icon: CalendarClock, target: 'recurring-routes' },
  { label: 'Định kỳ', icon: Repeat, target: 'repeat-schedule' },
  { label: 'Ví', icon: Wallet, target: 'wallet' },
  { label: 'Lịch sử', icon: History, target: 'trip-history' },
  { label: 'An toàn', icon: ShieldCheck, target: 'emergency-contacts' },
  { label: 'Thông báo', icon: Bell, target: 'notifications' },
];

export function HomeScreen() {
  const go = useGo();
  const insets = useSafeAreaInsets();
  const upcoming = TRIPS[1];

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      <MockBanner />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Grab-style coloured header: search pill + avatar */}
        <View className="bg-primary px-4 pt-3 pb-14">
          <View className="flex-row items-center">
            <Pressable
              onPress={() => go('place-picker')}
              accessibilityRole="search"
              className="flex-1 flex-row items-center bg-surface rounded-full px-4 min-h-[46px]"
            >
              <Icon icon={Search} size="md" tone="muted" />
              <Text className="text-[15px] text-muted ml-2">Bạn muốn đi đâu?</Text>
            </Pressable>
            <Pressable
              onPress={() => go('account')}
              accessibilityLabel="Tài khoản"
              className="ml-3"
            >
              <Avatar name={ME.name} size={40} />
            </Pressable>
          </View>
        </View>

        {/* Service grid card overlapping the header */}
        <View className="px-4 -mt-10">
          <Card className="flex-row flex-wrap py-2 px-1">
            {SERVICES.map(({ label, icon, target, tag }) => (
              <Pressable
                key={label}
                onPress={() => go(target)}
                accessibilityRole="button"
                className="w-1/4 items-center py-2"
              >
                <View className="w-14 h-14 rounded-2xl bg-primary-soft items-center justify-center">
                  <Icon icon={icon} size="lg" tone="primary" />
                </View>
                {tag ? (
                  <View className="absolute top-0.5 right-1 bg-accent rounded-full px-1.5">
                    <Text className="text-[9px] font-bold text-primary-strong">{tag}</Text>
                  </View>
                ) : null}
                <Text className="text-xs text-ink mt-1.5" numberOfLines={1}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </Card>

          {/* Quick-info cards (Grab "Payment / Account" row) */}
          <View className="flex-row mt-3">
            <Pressable onPress={() => go('wallet')} className="flex-1 mr-2">
              <Card className="py-3">
                <Text className="text-xs text-muted">Ví RouteShare</Text>
                <Text className="text-[15px] font-bold text-ink mt-0.5">450.000 đ</Text>
              </Card>
            </Pressable>
            <Pressable onPress={() => go('trust-score')} className="flex-1">
              <Card className="py-3">
                <Text className="text-xs text-muted">Trust Score</Text>
                <Text className="text-[15px] font-bold text-ink mt-0.5">{ME.trustScore}/100</Text>
              </Card>
            </Pressable>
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

          <SectionTitle title="Đi nhanh theo lịch cố định" />
          <View className="flex-row">
            {RECURRING_ROUTES.map((route) => (
              <Pressable
                key={route.id}
                onPress={() => go('search-results')}
                className="flex-1 mr-2"
              >
                <Card className="py-3">
                  <Icon icon={CalendarClock} size="md" tone="primary" />
                  <Text className="text-[15px] font-semibold text-ink mt-2">{route.name}</Text>
                  <Text className="text-xs text-muted" numberOfLines={1}>
                    {route.from} → {route.to}
                  </Text>
                  <Text className="text-xs text-muted">{route.window}</Text>
                </Card>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
