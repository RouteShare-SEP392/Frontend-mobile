// SRS #7 Home (Trip Search) — layout adapted from Grab Home on Mobbin:
// coloured header with search pill + avatar, service icon grid, quick-info cards.
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarClock, Search } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { MockBanner } from '../../kit/layout';
import { UberTileIcon, type UberTileName } from '../../icon-styles/uber-tiles';
import { Avatar, Badge, Card, SectionTitle } from '../../kit/primitives';
import { ME, RECURRING_ROUTES, TRIPS } from '../../mock/data';
import { useGo, type PrototypeScreenId } from '../../navigation';

// Uber-style service tiles: 3/4 renders on light-grey tiles, label inside the tile.
const SERVICES: { label: string; art: UberTileName; target: PrototypeScreenId; tag?: string }[] = [
  { label: 'Đi chung', art: 'car', target: 'place-picker', tag: 'Tiết kiệm' },
  { label: 'Đăng chuyến', art: 'publish', target: 'create-trip' },
  { label: 'Lịch cố định', art: 'calendar', target: 'recurring-routes' },
  { label: 'Định kỳ', art: 'repeat', target: 'repeat-schedule' },
  { label: 'Ví', art: 'wallet', target: 'wallet' },
  { label: 'Lịch sử', art: 'history', target: 'trip-history' },
  { label: 'An toàn', art: 'shield', target: 'emergency-contacts' },
  { label: 'Thông báo', art: 'bell', target: 'notifications' },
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
          <Card className="flex-row flex-wrap p-1.5">
            {SERVICES.map(({ label, art, target, tag }) => (
              <Pressable
                key={label}
                onPress={() => go(target)}
                accessibilityRole="button"
                accessibilityLabel={label}
                className="w-1/4 p-1"
              >
                <View className="rounded-xl bg-surface-muted items-center pt-1.5 pb-2">
                  <UberTileIcon name={art} size={52} />
                  <Text className="text-[11px] font-medium text-ink" numberOfLines={1}>
                    {label}
                  </Text>
                </View>
                {tag ? (
                  <View className="absolute top-0 left-1/2 -ml-7 w-14 items-center bg-primary rounded-full">
                    <Text className="text-[9px] font-bold text-on-primary">{tag}</Text>
                  </View>
                ) : null}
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
