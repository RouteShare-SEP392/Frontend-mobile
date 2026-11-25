import { ReviewInvitationHost } from '@/components/reviews/review-invitation-host';
import { ActiveTripsHome } from '@/components/active-trip/active-trips-home';
import React, { useState } from 'react';
import { PanResponder, View, ScrollView, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHomeScreen } from '@/hooks/use-home-screen';
import { useHomeSummary } from '@/hooks/use-home-summary';
import { useIsFocused, useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import { AssistantMark } from '@/components/assistant/assistant-mark';
import { Icon } from '@/components/ui/icon';
import { HomeHeader } from '@/components/home/home-header';
import { HomeSearchEntry } from '@/components/home/home-search-entry';
import { HomeServiceGrid } from '@/components/home/home-service-grid';
import { UpcomingTripCard } from '@/components/home/upcoming-trip-card';
import { PhoneVerificationBanner } from '@/components/home/phone-verification-banner';
import { HomeRecentSearches } from '@/components/home/home-recent-searches';
import { HomeFrequentRoutes } from '@/components/home/home-frequent-routes';
import { Button } from '@/components/ui/button';
import { Search } from '@/components/ui/solid-icons';

/**
 * Home — deliberately light: no map, no address input, no network images.
 * Searching happens on /search, opened from the fake search box.
 */
export default function HomeScreen() {
  const home = useHomeScreen();
  const summary = useHomeSummary();
  const router = useRouter();
  const focused = useIsFocused();
  const [assistantHidden, setAssistantHidden] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [homeWidth, setHomeWidth] = useState(0);
  const [drag] = useState(() => {
    let width = 0;
    let height = 0;
    let position = { x: 0, y: 0 };
    let origin = position;
    const move = (x: number, y: number) => {
      position = {
        x: Math.min(0, Math.max(72 - width, x)),
        y: Math.min(0, Math.max(128 - height, y)),
      };
      setOffset(position);
    };
    return {
      resize: (nextWidth: number, nextHeight: number) => {
        width = nextWidth;
        height = nextHeight;
        setHomeWidth(width);
        move(position.x, position.y);
      },
      ...PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, { dx, dy }) => Math.hypot(dx, dy) > 8,
        onPanResponderGrant: () => {
          origin = position;
        },
        onPanResponderMove: (_, { dx, dy }) => {
          if (width && height) move(origin.x + dx, origin.y + dy);
        },
      }),
    };
  });

  return (
    <SafeAreaView className="flex-1 bg-primary" edges={['top']}>
      <ReviewInvitationHost />
      <View
        style={{ flex: 1, position: 'relative' }}
        onLayout={({ nativeEvent }) => {
          const { width, height } = nativeEvent.layout;
          drag.resize(width, height);
        }}
      >
        <ScrollView className="flex-1 bg-surface" showsVerticalScrollIndicator={false}>
          {/* ── 1. Header ── */}
          <View className="bg-primary px-5 pt-2 pb-12">
            <HomeHeader
              avatarUrl={home.avatarUrl}
              initials={home.initials}
              displayName={home.displayName}
              greeting={home.greeting}
              hasUnreadNotifications={home.hasUnreadNotifications}
              onPressAvatar={home.openProfile}
              onPressNotification={() => router.push('/notifications')}
            />
          </View>

          {/* ── 2. Fake search box + saved places ── */}
          <HomeSearchEntry
            onPressSearch={home.openSearch}
            onSelectPlace={home.openSearchToPlace}
            onPressAssistant={() => router.push('/assistant')}
          />

          {/* ── 3. Blocking action: booking/publishing requires a verified phone ── */}
          {home.isPhoneUnverified && (
            <PhoneVerificationBanner onPressVerify={home.openVerifyPhone} />
          )}

          {/* ── 4. Shortcuts: Đi chung, Đăng chuyến, Chuyến định kỳ, Ví ── */}
          <HomeServiceGrid onNavigate={home.navigate} onSearchVehicle={home.searchWithVehicle} />

          <ActiveTripsHome />
          {/* ── 5. Upcoming trip ── */}
          <View className="flex-row items-center justify-between mx-5 mt-5">
            <Text className="text-base font-bold text-ink">Chuyến sắp tới</Text>
            {summary.hasMore && (
              <Pressable
                accessibilityRole="button"
                className="min-h-11 justify-center"
                onPress={() => router.push('/(tabs)/my-trips')}
              >
                <Text className="text-primary text-sm font-semibold">Xem tất cả →</Text>
              </Pressable>
            )}
          </View>
          {summary.upcomingTrips.length > 0 ? (
            summary.upcomingTrips.map((trip) => (
              <UpcomingTripCard
                key={`${trip.kind}-${trip.id}`}
                trip={trip}
                onPress={(item) =>
                  item.kind === 'driver'
                    ? router.push({ pathname: '/published-trip-detail', params: { id: item.id } })
                    : router.push({ pathname: '/booking/[id]', params: { id: item.id } })
                }
              />
            ))
          ) : !summary.error ? (
            <View className="mx-5 mt-2.5 rounded-2xl border border-neutral-100 bg-surface-muted/60 px-4 py-4">
              <Text className="text-sm font-semibold text-ink">Bạn chưa có chuyến nào sắp tới</Text>
              <Text className="text-xs text-muted mt-1 leading-4">
                Tìm chuyến đi chung phù hợp với lịch trình của bạn ngay.
              </Text>
              <Button
                leftIcon={Search}
                size="sm"
                onPress={home.openSearch}
                className="mt-3 self-start"
              >
                Tìm chuyến ngay
              </Button>
            </View>
          ) : null}
          {summary.error && (
            <Pressable
              accessibilityRole="button"
              className="mx-5 min-h-11 justify-center mt-3"
              onPress={() => void summary.refresh().catch(() => {})}
            >
              <Text className="text-danger-strong text-xs">
                Không tải đủ chuyến sắp tới. Chạm để thử lại.
              </Text>
            </Pressable>
          )}

          {/* ── 6. Frequent routes (fixed schedules with a saved route) ── */}
          <HomeFrequentRoutes schedules={home.frequentRoutes} onSelect={home.openFrequentRoute} />

          {/* ── 7. Recent searches ── */}
          <HomeRecentSearches
            recentSearches={home.recentSearches}
            onSelect={home.openRecentSearch}
          />

          <View className={assistantHidden ? 'h-8' : 'h-24'} />
        </ScrollView>
        {!assistantHidden && (
          <View
            {...drag.panHandlers}
            style={{
              position: 'absolute',
              right: 16,
              bottom: 16,
              transform: [{ translateX: offset.x }, { translateY: offset.y }],
            }}
          >
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                bottom: 60,
                right: Math.min(0, homeWidth - 176 + offset.x),
                width: 144,
              }}
              className="rounded-xl border border-border bg-surface px-2 py-1.5 shadow-sm"
            >
              <Text className="text-center text-xs font-medium text-ink">
                Mình giúp gì cho bạn?
              </Text>
            </View>
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                bottom: 56,
                right: 24,
                width: 9,
                height: 9,
                transform: [{ rotate: '45deg' }],
              }}
              className="border-b border-r border-border bg-surface"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mở trợ lý AI"
              className="h-14 w-14 items-center justify-center rounded-full border border-border bg-surface shadow-sm"
              onPress={() => router.push('/assistant')}
            >
              <AssistantMark size={42} motion={focused ? 'entrance' : 'none'} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ẩn lối tắt trợ lý AI"
              hitSlop={8}
              style={{ position: 'absolute', top: -6, right: -6 }}
              className="h-6 w-6 items-center justify-center rounded-full border border-border bg-surface"
              onPress={() => setAssistantHidden(true)}
            >
              <Icon icon={X} size="xs" tone="subtle" />
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
