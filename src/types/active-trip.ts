import type { VehicleType } from '@/types';

export type JourneyAction =
  'ARRIVE_PICKUP' | 'BOARD' | 'ABSENCE' | 'ALIGHT' | 'ARRIVE_REST' | 'DEPART_REST' | 'COMPLETE';
export interface ActivePosition {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  sampledAt: string;
  bearing?: number | null;
}
export interface ActiveMilestone {
  id: string;
  type: string;
  label: string;
  latitude: number;
  longitude: number;
  routeMeters: number;
  appointment?: string | null;
  eta?: string | null;
  seats?: number | null;
  passengerName?: string | null;
  passengerPhone?: string | null;
  passengerAvatarUrl?: string | null;
  arrivedAt?: string | null;
  zeroWait?: boolean | null;
  restArrivedAt?: string | null;
  restDepartureAt?: string | null;
  bookingId?: string | null;
}
export interface ActiveTripView {
  vehicleType?: VehicleType | null;
  canCancelBeforeBoarding?: boolean;
  supportsDropoffSettlement?: boolean | null;
  uncollectedBookings?:
    | (Pick<
        import('./booking-api').BookingApi,
        | 'baseAmount'
        | 'discountPercent'
        | 'discountAmount'
        | 'platformFee'
        | 'driverEarnings'
        | 'driverNetAfterFeesVnd'
        | 'pickupSurchargeVnd'
      > & { bookingId: string; passengerName: string; totalAmount: string })[]
    | null;
  nextMilestoneId?: string | null;
  allowedActions?: JourneyAction[] | null;
  actionBlockedReason?: string | null;
  tripId: string;
  viewerId: string;
  role: 'DRIVER' | 'PASSENGER';
  bookingId?: string | null;
  boardedAt?: string | null;
  status: string;
  actualStartedAt?: string;
  routePolyline?: string | null;
  fullRoutePolyline?: string | null;
  position?: ActivePosition | null;
  positionQuality: string;
  milestones: ActiveMilestone[];
  pendingCount: number;
  viewerPollSeconds: number;
  uploadSeconds: number;
  stationarySeconds: number;
  gpsMaxAgeSeconds: number;
  proximityMeters?: number | null;
  distanceToNextMeters?: number | null;
}
