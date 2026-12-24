export type BookingApiStatus =
  'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED' | 'EXPIRED' | 'COMPLETED';
export type BookingRejectionReason =
  'DRIVER_DECLINED' | 'SEATS_UNAVAILABLE' | 'PICKUP_PASSED' | null;

export interface BookingApi {
  isRecurringTrip?: boolean | null;
  bookedDistanceMeters?: number | null;
  recurringEnrollment?: { enrollmentId: string; status: string; mode: string } | null;
  id: string;
  bookingCode: string;
  tripId: string;
  status: BookingApiStatus;
  fareStatus?: string | null;
  totalAmount?: string | null;
  baseAmount?: string | null;
  originalFareAmount?: string | null;
  discountSource?: string | null;
  discountPercent?: string | null;
  discountAmount?: string | null;
  platformFee?: string | null;
  estimatedDriverNetVnd?: string | null;
  driverNetAfterFeesVnd?: string | null;
  driverEarnings?: string | null;
  collectionState?: 'UNFINALIZED' | 'UNCONFIRMED' | 'RECEIVED' | 'NOT_REQUIRED' | null;
  receiptConfirmedAt?: string | null;
  receiptMethod?: 'CASH' | 'BANK_TRANSFER' | 'WALLET' | null;
  walletHeldVnd?: string | null;
  walletReleasedVnd?: string | null;
  walletOriginalHoldVnd?: string | null;
  farePlatformFeePercent?: string | null;
  walletDriverCreditVnd?: string | null;
  exemptionReason?: string | null;
  supportsDropoffSettlement?: boolean | null;
  boardedAt?: string | null;
  alightedAt?: string | null;
  cancellationReasonCode?: string | null;
  cancellationExplanation?: string | null;
  seatsBooked: number;
  estimatedTotalAmount: string | null;
  pickupSurchargeVnd?: number | null;
  estimatedFareDetails?: Pick<
    import('@/types/trip-result').EstimatedFareDetails,
    'baseAmount' | 'platformFee' | 'platformFeePercent' | 'discountAmount' | 'pickupSurchargeVnd'
  > | null;
  plannedPickupTime: string;
  originalAcceptedPickupTime?: string | null;
  replacementTripId?: string | null;
  plannedDropoffTime: string;
  pickupLabel: string;
  dropoffLabel: string;
  pickupMeetingLabel?: string | null;
  dropoffMeetingLabel?: string | null;
  pickupLatitude: number | null;
  pickupLongitude: number | null;
  dropoffLatitude: number | null;
  dropoffLongitude: number | null;
  expiresAt: string | null;
  requestedAt: string;
  confirmedAt?: string | null;
  rejectionReasonCode: BookingRejectionReason;
  driverRejectionExplanation: string | null;
  passengerDisplayName: string | null;
  driverDisplayName: string | null;
  vehiclePhotoUrl?: string | null;
  driverAvatarUrl?: string | null;
  vehicleLabel: string | null;
  vehicleType?: string | null;
  vehiclePlate: string | null;
}

export interface BookingStopOption {
  pickupAccessSeconds?: number | null;
  dropoffAccessSeconds?: number | null;
  pickupStopId: string;
  dropoffStopId: string;
  pickupTripLegId: string;
  dropoffTripLegId: string;
  pickupFraction: string;
  dropoffFraction: string;
  pickupMeetingLabel: string;
  dropoffMeetingLabel: string;
  plannedPickupTime: string;
  plannedDropoffTime: string;
  availableSeatsOnSegment: number;
}

export interface BookingPreviewApi {
  meetingStopSuggestionLimit?: number | null;
  pickupWalk?: import('@/lib/walking').Walk | null;
  dropoffWalk?: import('@/lib/walking').Walk | null;
  pickupStopId?: string | null;
  dropoffStopId?: string | null;
  pickupStopArrivalTime?: string | null;
  stopOptions?: BookingStopOption[] | null;
  walletQuote?: { maximumVnd: string; availableVnd: string; reference: string } | null;
  segmentDistanceMeters: number | null;
  originalEstimatedTotalAmount: string;
  estimatedFareDetails?: import('@/types/trip-result').EstimatedFareDetails | null;
  repeatPassengerDiscountPercent: number;
  segmentPolyline?: string | null;
  tripId: string;
  pickupLabel: string;
  dropoffLabel: string;
  pickupMeetingLabel?: string | null;
  dropoffMeetingLabel?: string | null;
  requestedPickupLatitude: number;
  requestedPickupLongitude: number;
  requestedDropoffLatitude: number;
  requestedDropoffLongitude: number;
  pickupTripLegId: string;
  pickupFraction: string;
  pickupLatitude: number;
  pickupLongitude: number;
  plannedPickupTime: string;
  dropoffTripLegId: string;
  dropoffFraction: string;
  dropoffLatitude: number;
  dropoffLongitude: number;
  plannedDropoffTime: string;
  availableSeatsOnSegment: number;
  seatsBooked: number;
  estimatedTotalAmount: string;
}

export interface CursorPage<T> {
  items: T[];
  hasNextPage: boolean;
  endCursor: string | null;
}
