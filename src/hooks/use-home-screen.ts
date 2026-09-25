import { useCallback, useMemo } from 'react';
import { useRouter, type Href } from 'expo-router';
import { useAuth } from '@/context/auth.context';
import { SavedPlace } from '@/constants/saved-places';
import { useTripSearchStore, RecentSearch } from '@/stores/use-search-store';

/** Home shows only the latest few; the full list lives on the search screen. */
const HOME_RECENT_LIMIT = 3;

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Chào buổi sáng';
  if (hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return 'RS';
}

export function useHomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const setDestination = useTripSearchStore((state) => state.setDestination);
  const applyRecentSearch = useTripSearchStore((state) => state.applyRecentSearch);
  const recentSearches = useTripSearchStore((state) => state.recentSearches);

  const displayName = user?.fullName || 'Bạn';
  const homeRecentSearches = useMemo(
    () => recentSearches.slice(0, HOME_RECENT_LIMIT),
    [recentSearches],
  );

  const navigate = useCallback((href: Href) => router.push(href), [router]);

  const openSearch = useCallback(() => router.push('/search'), [router]);

  // Saved-place chips ("Nhà", "Công ty") prefill the destination.
  const openSearchToPlace = useCallback(
    (place: SavedPlace) => {
      setDestination(place.location);
      router.push('/search');
    },
    [setDestination, router],
  );

  // Recent routes open the form prefilled so date/time can still be adjusted.
  const openRecentSearch = useCallback(
    (recent: RecentSearch) => {
      applyRecentSearch(recent);
      router.push('/search');
    },
    [applyRecentSearch, router],
  );

  const openProfile = useCallback(() => router.push('/(tabs)/profile'), [router]);
  const openVerifyPhone = useCallback(() => router.push('/verify-phone'), [router]);
  // Booked trips live in "Chuyến đi" — trip-detail is the pre-booking screen.
  const openUpcomingTrip = useCallback(() => router.push('/(tabs)/my-trips'), [router]);

  return {
    avatarUrl: user?.avatarUrl || null,
    displayName,
    initials: getInitials(displayName),
    greeting: getGreeting(),
    isPhoneUnverified: !!user && !user.isPhoneVerified,
    recentSearches: homeRecentSearches,
    navigate,
    openSearch,
    openSearchToPlace,
    openRecentSearch,
    openProfile,
    openVerifyPhone,
    openUpcomingTrip,
  };
}
