import { useCallback, useMemo } from 'react';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useAuth } from '@/context/auth.context';
import { useQuery } from '@apollo/client/react';
import { ME_QUERY, type MeQueryResult } from '@/graphql/queries/user.queries';
import { MY_NOTIFICATIONS_QUERY } from '@/graphql/queries/notification.queries';
import type { InboxPage } from '@/types/notification-inbox';
import { SavedPlace } from '@/constants/saved-places';
import { useTripSearchStore, RecentSearch, type VehicleFilter } from '@/stores/use-search-store';
import { firstRecurringDayKey } from '@/lib/trip-calendar';
import { FixedSchedule, useFixedSchedulesStore } from '@/stores/use-fixed-schedules-store';

/** Home shows only the latest few; the full list lives on the search screen. */
const HOME_RECENT_LIMIT = 3;
const HOME_ROUTES_LIMIT = 3;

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
  // Reuse the Me data already loaded by authentication/tab navigation.
  const { data: meData } = useQuery<MeQueryResult>(ME_QUERY, { fetchPolicy: 'cache-only' });
  const { data: notifData } = useQuery<{ myNotifications: InboxPage }>(MY_NOTIFICATIONS_QUERY, {
    variables: { first: 20 },
    fetchPolicy: 'cache-and-network',
    skip: !user,
  });
  const hasUnreadNotifications = useMemo(
    () => (notifData?.myNotifications?.items ?? []).some((item) => !item.readAt),
    [notifData],
  );
  const router = useRouter();
  const setDestination = useTripSearchStore((state) => state.setDestination);
  const applyRecentSearch = useTripSearchStore((state) => state.applyRecentSearch);
  const recentSearches = useTripSearchStore((state) => state.recentSearches);
  const setOrigin = useTripSearchStore((state) => state.setOrigin);
  const setFixedTime = useTripSearchStore((state) => state.setFixedTime);
  const departureDate = useTripSearchStore((state) => state.departureDate);
  const setDepartureDate = useTripSearchStore((state) => state.setDepartureDate);
  const setVehicleFilter = useTripSearchStore((state) => state.setVehicleFilter);
  const schedules = useFixedSchedulesStore((state) => state.schedules);

  // Home's header is dark moss: light status bar text while Home is focused,
  // back to dark when leaving (every other screen has a light background).
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('dark');
    }, []),
  );

  const displayName = user?.fullName || 'Bạn';
  const frequentRoutes = useMemo(
    () => schedules.filter((s) => s.origin && s.destination).slice(0, HOME_ROUTES_LIMIT),
    [schedules],
  );
  const homeRecentSearches = useMemo(
    () => recentSearches.slice(0, HOME_RECENT_LIMIT),
    [recentSearches],
  );

  const navigate = useCallback((href: Href) => router.push(href), [router]);

  // A fresh search starts without endpoints; the Ô tô / Xe máy tiles preselect only a type.
  const searchWithVehicle = useCallback(
    (vehicle: VehicleFilter) => {
      useTripSearchStore.getState().reset();
      setVehicleFilter(vehicle);
      router.push({ pathname: '/search', params: { focus: 'destination' } });
    },
    [setVehicleFilter, router],
  );
  const openSearch = useCallback(() => searchWithVehicle('ALL'), [searchWithVehicle]);

  // Saved-place chips ("Nhà", "Công ty") prefill the destination.
  const openSearchToPlace = useCallback(
    (place: SavedPlace) => {
      useTripSearchStore.getState().reset();
      setDestination(place.location);
      router.push('/search');
    },
    [setDestination, router],
  );

  // Recent routes open the form prefilled so date/time can still be adjusted.
  const openRecentSearch = useCallback(
    (recent: RecentSearch) => {
      applyRecentSearch(recent);
      setVehicleFilter('ALL');
      router.push('/search');
    },
    [applyRecentSearch, setVehicleFilter, router],
  );

  // Route + time go to the store; the search screen restores the recurring days from scheduleId.
  const openFrequentRoute = useCallback(
    (schedule: FixedSchedule) => {
      if (schedule.origin) setOrigin(schedule.origin);
      if (schedule.destination) setDestination(schedule.destination);
      setFixedTime(schedule.time);
      // Start the series on one of the schedule's weekdays, not on whatever day was last picked.
      const startKey = firstRecurringDayKey(departureDate, schedule.days);
      if (startKey) setDepartureDate(startKey);
      setVehicleFilter('ALL');
      router.push({ pathname: '/search', params: { scheduleId: schedule.id } });
    },
    [
      setOrigin,
      setDestination,
      setFixedTime,
      departureDate,
      setDepartureDate,
      setVehicleFilter,
      router,
    ],
  );

  const openProfile = useCallback(() => router.push('/(tabs)/profile'), [router]);
  const openVerifyPhone = useCallback(() => router.push('/verify-phone'), [router]);
  const openUpcomingTrip = useCallback(
    (bookingId: string) => router.push({ pathname: '/booking/[id]', params: { id: bookingId } }),
    [router],
  );

  return {
    avatarUrl: user?.avatarUrl || null,
    displayName,
    initials: getInitials(displayName),
    greeting: getGreeting(),
    isPhoneUnverified: !!user && !user.isPhoneVerified,
    isDriverApproved: (meData?.me?.isDriverApproved ?? user?.isDriverApproved) === true,
    hasUnreadNotifications,
    recentSearches: homeRecentSearches,
    frequentRoutes,
    openFrequentRoute,
    navigate,
    searchWithVehicle,
    openSearch,
    openSearchToPlace,
    openRecentSearch,
    openProfile,
    openVerifyPhone,
    openUpcomingTrip,
  };
}
