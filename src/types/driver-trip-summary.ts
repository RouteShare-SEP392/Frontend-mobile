export interface DriverTripSummary {
  collectedAmount?: string | null;
  netCollectedAmount?: string | null;
  collectedPlatformFee?: string | null;
  driverWalletCredit?: string | null;
  walletPlatformCredit?: string | null;
  cashCollectedAmount?: string | null;
  cashPlatformFee?: string | null;
  walletFeeDebited?: string | null;
  walletFeeOutstanding?: string | null;
  uncollectedAmount?: string | null;
  finalizedTotalAmount?: string | null;
  platformFee?: string | null;
  driverEarnings?: string | null;
  mapBookings: DriverMapBooking[];
  totalSeats: number;
  pendingCount: number;
  nextPendingPickup: string | null;
  confirmedCount: number;
  passengerJourneys: number;
  intervals: {
    tripLegId: string;
    startFraction: string;
    endFraction: string;
    fromLabel: string;
    toLabel: string;
    reservedSeats: number;
    availableSeats: number;
  }[];
}

export interface DriverMapBooking {
  id: string;
  passengerName: string;
  seatsBooked: number;
  pickupLabel: string;
  dropoffLabel: string;
  pickupMeetingLabel?: string | null;
  dropoffMeetingLabel?: string | null;
  plannedPickupTime: string;
  plannedDropoffTime: string;
  pickupLatitude: number | null;
  pickupLongitude: number | null;
  dropoffLatitude: number | null;
  dropoffLongitude: number | null;
}
