import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth.context';
import { MapLocation } from '@/constants/map-locations';
import { useTripSearchStore } from '@/stores/use-search-store';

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

function formatVietnameseDate(dateStr: string): string {
  const date = new Date(dateStr);
  const dayNames = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const dayName = dayNames[date.getDay()];
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dayName}, ${dd}/${mm}`;
}

export type TripType = 'single' | 'recurring';

export interface HomeScreenData {
  avatarUrl: string | null;
  displayName: string;
  initials: string;
  greeting: string;
  origin: MapLocation;
  destination: MapLocation;
  departureDate: string;
  departureDateFormatted: string;
  seatsNeeded: number;
  tripType: TripType;
}

export interface HomeScreenActions {
  setOrigin: (origin: MapLocation) => void;
  setDestination: (destination: MapLocation) => void;
  setTripType: (type: TripType) => void;
  handleSwapLocations: () => void;
  handleDecrement: () => void;
  handleIncrement: () => void;
  onSearchPress: () => void;
}

export function useHomeScreen(): HomeScreenData & HomeScreenActions {
  const { user } = useAuth();
  const router = useRouter();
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

  const avatarUrl = user?.avatarUrl || null;
  const displayName = user?.fullName || 'Bạn';
  const initials = getInitials(displayName);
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

  const onSearchPress = useCallback(() => {
    router.push('/(tabs)/trips');
  }, [router]);

  return {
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
    setOrigin,
    setDestination,
    setTripType,
    handleSwapLocations,
    handleDecrement,
    handleIncrement,
    onSearchPress,
  };
}
