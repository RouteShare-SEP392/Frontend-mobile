/**
 * Adapter layer: converts raw GraphQL `tripDetail` response shapes into the
 * FE-internal types used by `use-trip-fare` and `trip-detail` screen.
 *
 * Keeping this as pure functions (no hooks, no side-effects) makes it trivial
 * to unit-test independently of React and Apollo.
 */

import { TripDetail, TripDetailStop } from '@/types/trip-detail';
import { TripStop } from '@/types/trip';
import { haversineDistanceMeters } from '@/lib/geo';

// ─── Stop adapter ───────────────────────────────────────────────────────────

/** ISO timestamp → "07:30" displayed in Asia/Ho_Chi_Minh timezone. */
function toTimeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  });
}

/**
 * Builds cumulative road-km for each stop using straight-line haversine
 * between consecutive stops (×1 factor — no route inflation).
 *
 * Precision note: This is intentionally approximate. When the BE exposes
 * `trip_legs.distance_km` we will upgrade to exact road distance.
 */
function computeCumulativeKm(stops: TripDetailStop[]): number[] {
  const acc: number[] = [0];
  for (let i = 1; i < stops.length; i++) {
    const prev = stops[i - 1];
    const curr = stops[i];
    const distKm =
      haversineDistanceMeters(
        { label: prev.stopName, latitude: prev.latitude, longitude: prev.longitude },
        { label: curr.stopName, latitude: curr.latitude, longitude: curr.longitude },
      ) / 1000;
    acc.push(acc[i - 1] + distKm);
  }
  return acc;
}

/**
 * Converts raw BE stops into FE `TripStop[]` sorted by sequence order.
 * Calculates `distanceFromStartKm` via cumulative haversine.
 */
export function adaptStops(raw: TripDetailStop[]): TripStop[] {
  const sorted = [...raw].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  const cumKm = computeCumulativeKm(sorted);
  return sorted.map((s, i) => ({
    id: s.id,
    sequenceOrder: s.sequenceOrder,
    label: s.stopName,
    latitude: s.latitude,
    longitude: s.longitude,
    time: toTimeLabel(s.plannedArrivalTime),
    distanceFromStartKm: cumKm[i],
  }));
}

// ─── Driver card adapter ─────────────────────────────────────────────────────

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return fullName.substring(0, 2).toUpperCase();
}

export interface DriverCardInfo {
  id: string;
  name: string;
  initials: string;
  avatarUrl: string | null;
  rating: number;
  completedTripsCount: number;
  phone: string;
  isVerified: boolean;
  vehicleName: string;
  vehiclePlate: string;
  vehicleColor: string;
  reviewCount?: number;
}

/**
 * Converts raw BE `driver` + `vehicle` fields into the shape consumed by the
 * driver card section in `trip-detail.tsx`.
 */
export function adaptDriverCard(trip: TripDetail): DriverCardInfo {
  const d = trip.driver;
  const v = trip.vehicle;
  return {
    id: d?.id ?? '',
    name: d?.fullName ?? 'Tài xế',
    initials: getInitials(d?.fullName ?? 'RS'),
    avatarUrl: d?.avatarUrl ?? null,
    rating: d?.ratingAsDriver ?? 0,
    completedTripsCount: d?.totalRidesAsDriver ?? 0,
    phone: d?.phone ?? '',
    isVerified: true,
    vehicleName: v ? `${v.make} ${v.model}` : '',
    vehiclePlate: v?.plateNumber ?? '',
    vehicleColor: v?.color ?? '',
    reviewCount: d?.reviewCountAsDriver,
  };
}
