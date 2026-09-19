import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useUser } from '@clerk/clerk-expo';
import { useTripSearchStore } from '@/stores/use-search-store';

import { useQuery } from '@apollo/client/react';
import { ME_QUERY, type MeQueryResult } from '@/graphql/queries/user.queries';

// ─── Helper functions (pure, no React) ───

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Chào buổi sáng';
  if (hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

function getInitials(user: any): string {
  if (user?.firstName && user?.lastName) {
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  }
  if (user?.firstName) return user.firstName.substring(0, 2).toUpperCase();
  const email = user?.emailAddresses?.[0]?.emailAddress;
  if (email) return email.substring(0, 2).toUpperCase();
  return 'RS';
}

function formatVietnameseDate(dateStr: string): string {
  const date = new Date(dateStr);
  const dayNames = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const dayName = dayNames[date.getDay()];
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dayName}, ${dd}/${mm}`;
}

// ─── Types ───

export type TripType = 'single' | 'recurring';

export interface HomeScreenData {
  /** Avatar image URL if present */
  avatarUrl: string | null;
  /** Display name for greeting */
  displayName: string;
  /** 2-char initials for avatar fallback */
  initials: string;
  /** Vietnamese greeting based on time of day */
  greeting: string;
  /** Trip search fields from Zustand store */
  origin: string;
  destination: string;
  departureDate: string;
  /** Formatted Vietnamese date string, e.g. "Thứ 6, 12/09" */
  departureDateFormatted: string;
  seatsNeeded: number;
  /** Current trip type selection */
  tripType: TripType;
}

export interface HomeScreenActions {
  setOrigin: (origin: string) => void;
  setDestination: (destination: string) => void;
  setTripType: (type: TripType) => void;
  handleSwapLocations: () => void;
  handleDecrement: () => void;
  handleIncrement: () => void;
  onSearchPress: () => void;
}

// ─── Hook ───

export function useHomeScreen(): HomeScreenData & HomeScreenActions {
  const { user } = useUser();
  const {
    origin,
    destination,
    departureDate,
    seatsNeeded,
    setOrigin,
    setDestination,
    setSeatsNeeded,
  } = useTripSearchStore();

  const [tripType, setTripType] = useState<TripType>('single');

  const { data } = useQuery<MeQueryResult>(ME_QUERY, {
    fetchPolicy: 'cache-first',
    errorPolicy: 'all',
  });

  const hasRealImage = Boolean(user?.hasImage);
  const avatarUrl =
    data?.me?.profile?.avatarUrl || (hasRealImage ? (user?.imageUrl ?? null) : null);
  const displayName =
    data?.me?.profile?.fullName ||
    user?.firstName ||
    user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] ||
    'Bạn';
  const initials = getInitials(user);
  const greeting = getGreeting();
  const departureDateFormatted = useMemo(
    () => formatVietnameseDate(departureDate),
    [departureDate],
  );

  const handleSwapLocations = useCallback(() => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  }, [origin, destination, setOrigin, setDestination]);

  const handleDecrement = useCallback(() => {
    if (seatsNeeded > 1) setSeatsNeeded(seatsNeeded - 1);
  }, [seatsNeeded, setSeatsNeeded]);

  const handleIncrement = useCallback(() => {
    if (seatsNeeded < 6) setSeatsNeeded(seatsNeeded + 1);
  }, [seatsNeeded, setSeatsNeeded]);

  const router = useRouter();

  const onSearchPress = useCallback(() => {
    router.push('/trip-search-results');
  }, [router]);

  return {
    // Data
    avatarUrl,
    displayName,
    initials,
    greeting,
    origin,
    destination,
    departureDate,
    departureDateFormatted,
    seatsNeeded,
    tripType,
    // Actions
    setOrigin,
    setDestination,
    setTripType,
    handleSwapLocations,
    handleDecrement,
    handleIncrement,
    onSearchPress,
  };
}
