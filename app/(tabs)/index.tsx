import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHomeScreen } from '@/hooks/use-home-screen';
import { useHomeSummary } from '@/hooks/use-home-summary';
import { HomeHeader } from '@/components/home/home-header';
import { HomeSearchEntry } from '@/components/home/home-search-entry';
import { HomeServiceGrid } from '@/components/home/home-service-grid';
import { UpcomingTripCard } from '@/components/home/upcoming-trip-card';
import { PhoneVerificationBanner } from '@/components/home/phone-verification-banner';
import { HomeRecentSearches } from '@/components/home/home-recent-searches';
import { HomeFrequentRoutes } from '@/components/home/home-frequent-routes';

/**
 * Home — deliberately light: no map, no address input, no network images.
 * Searching happens on /search, opened from the fake search box.
 */
export default function HomeScreen() {
  const home = useHomeScreen();
  const { upcomingTrip } = useHomeSummary();

  return (
    <SafeAreaView className="flex-1 bg-brand-700" edges={['top']}>
      <ScrollView className="flex-1 bg-canvas" showsVerticalScrollIndicator={false}>
        {/* ── 1. Header ── */}
        <View className="bg-brand-700 px-5 pt-2 pb-11">
          <HomeHeader
            avatarUrl={home.avatarUrl}
            initials={home.initials}
            displayName={home.displayName}
            greeting={home.greeting}
            onPressAvatar={home.openProfile}
          />
        </View>

        {/* ── 2. Fake search box + saved places ── */}
        <HomeSearchEntry onPressSearch={home.openSearch} onSelectPlace={home.openSearchToPlace} />

        {/* ── 3. Service grid ── */}
        <HomeServiceGrid onNavigate={home.navigate} />

        {/* ── 4. Upcoming trip ── */}
        {upcomingTrip && <UpcomingTripCard trip={upcomingTrip} onPress={home.openUpcomingTrip} />}

        {/* ── 5. Pending actions ── */}
        {home.isPhoneUnverified && <PhoneVerificationBanner onPressVerify={home.openVerifyPhone} />}

        {/* ── 6. Frequent routes (fixed schedules with a saved route) ── */}
        <HomeFrequentRoutes schedules={home.frequentRoutes} onSelect={home.openFrequentRoute} />

        {/* ── 7. Recent searches ── */}
        <HomeRecentSearches recentSearches={home.recentSearches} onSelect={home.openRecentSearch} />

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
