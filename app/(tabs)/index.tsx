import { ReviewInvitationHost } from '@/components/reviews/review-invitation-host';
import { ActiveTripsHome } from '@/components/active-trip/active-trips-home';
import React from 'react';
import { View, ScrollView, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHomeScreen } from '@/hooks/use-home-screen';
import { useHomeSummary } from '@/hooks/use-home-summary';
import { useRouter } from 'expo-router';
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

  return (
    <SafeAreaView className="flex-1 bg-primary" edges={['top']}>
      <ReviewInvitationHost />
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
            onPressAssistant={() => router.push('/assistant')}
          />
        </View>

        {/* ── 2. Fake search box + saved places ── */}
        <HomeSearchEntry onPressSearch={home.openSearch} onSelectPlace={home.openSearchToPlace} />

        {/* ── 3. Blocking action: booking/publishing requires a verified phone ── */}
        {home.isPhoneUnverified && <PhoneVerificationBanner onPressVerify={home.openVerifyPhone} />}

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
        <HomeRecentSearches recentSearches={home.recentSearches} onSelect={home.openRecentSearch} />

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
