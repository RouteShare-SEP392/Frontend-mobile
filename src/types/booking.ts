import { BookingStatus } from '@/types';
import type { MapLocation } from '@/constants/map-locations';

export interface BookingDriver {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string | null;
  rating: number;
  vehicleLabel: string;
  vehicleType?: string | null;
  vehiclePlate: string;
}

/** A passenger's booking as shown in "Chuyến đi" (upcoming + history). */
export interface MyBooking {
  isRecurringTrip?: boolean | null;
  id: string;
  tripCode: string;
  status: BookingStatus;
  /** ISO datetime of pickup. */
  departureAt: string;
  plannedDropoffTime?: string | null;
  boardedAt?: string | null;
  alightedAt?: string | null;
  originLabel: string;
  destinationLabel: string;
  rebookRoute?: { origin: MapLocation; destination: MapLocation };
  pickupNote?: string;
  driver: BookingDriver;
  seats: number;
  /** Estimate only; final amount is settled after the trip. */
  totalPrice: number;
  fareAmount?: string | null;
  fareFinalized?: boolean;
  collectionLabel?: string;
  conversationId?: string;
  /** Stars the passenger gave the driver — only for COMPLETED. */
  myRating?: number;
  /** Why it ended without completing (CANCELLED / REJECTED / EXPIRED). */
  endedReason?: string;
  endedReasonDetail?: string;
}
