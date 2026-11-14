import type { CursorPage } from './booking-api';
export type EnrollmentMode = 'AUTO_BOOK' | 'REMIND_TO_BOOK';
export type EnrollmentStatus =
  'PENDING_APPROVAL' | 'APPROVED' | 'NEEDS_CONSENT' | 'REJECTED' | 'STOPPED';
export interface RecurringScope {
  weekdays: number[];
  seatsBooked: number;
  pickup: { latitude: number; longitude: number };
  dropoff: { latitude: number; longitude: number };
  pickupLabel: string;
  dropoffLabel: string;
  pickupWindowStart: string;
  pickupWindowEnd: string;
  maxCostPerKm: string;
}
export interface RecurringEnrollment {
  pendingWeekdays?: number[] | null;
  nextBookedDropoffAt?: string | null;
  driverName?: string | null;
  driverAvatarUrl?: string | null;
  vehicleModel?: string | null;
  retainedUpcomingDates?: string[] | null;
  stoppedByDriver?: boolean | null;
  waitingForTrips?: boolean | null;
  id: string;
  templateId: string;
  passengerId: string;
  mode: EnrollmentMode;
  status: EnrollmentStatus;
  version: number;
  templateVersion: number;
  scope: RecurringScope;
  approvedScope: RecurringScope | null;
  createdAt: string;
  approvedAt: string | null;
  stoppedAt: string | null;
  passengerAvatarUrl?: string | null;
  passengerName?: string | null;
  originName?: string | null;
  destinationName?: string | null;
}
export interface RecurringEnrollmentDate {
  id: string;
  occurrenceId: string;
  tripId: string;
  currentTripId: string;
  bookingId: string | null;
  localDate: string;
  state: string;
  reasonCode: string | null;
  priorityUntil: string | null;
  releasedAt: string | null;
  releaseReason: string | null;
  seatsBooked: number;
  tripStatus: string;
  departureTime: string;
  replacementTripId: string | null;
  bookingStatus: string | null;
  plannedPickupTime: string | null;
  plannedDropoffTime?: string | null;
  acceptedScope: RecurringScope;
}
export interface RecurringCancellationPreview {
  enrollmentId: string;
  previewToken: string;
  bookings: { bookingId: string; localDate: string; eligible: boolean; reason?: string | null }[];
}
export interface RecurringCancellationResult {
  enrollmentId: string;
  stopped: boolean;
  outcomes: {
    bookingId: string;
    state: 'CANCELLED' | 'PRESERVED' | 'UNAVAILABLE';
    reason?: string | null;
  }[];
}
export interface PublicRecurringTemplate {
  id: string;
  version: number;
  weekdays: number[];
  localTime: string;
  originName: string;
  destinationName: string;
  costPerKm: string;
  totalSeatsOffered: number;
  vehicleType: string;
  registrationStatus: 'OPEN' | 'WAITING' | 'ARCHIVED';
}
export interface RecurringCalendarDate {
  id: string;
  localDate: string;
  tripId: string;
  status: string;
  departureTime: string;
  estimatedArrivalTime: string;
  totalSeatsOffered: number;
  canBook: boolean;
  publishedAt: string;
}
export type RecurringCalendarPage = CursorPage<RecurringCalendarDate> & {
  template: PublicRecurringTemplate;
};
export interface RecurringEnrollmentOutcome {
  enrollmentId: string;
  occurrenceId: string;
  state: string;
  reasonCode?: string | null;
  bookingId?: string | null;
}
