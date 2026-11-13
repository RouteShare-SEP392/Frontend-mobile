import { useRouter } from 'expo-router';
import { useCallback } from 'react';

/** Every prototype screen id; one per row of RouteShare_Screen_List.md (mobile). */
export const PROTOTYPE_SCREEN_IDS = [
  // Design system demo
  'design-system',
  'art-icons',
  'uber-icons',
  // Authentication
  'onboarding',
  'sign-up',
  'otp',
  'login',
  'forgot-password',
  'reset-password',
  'google-onboarding',
  'verify-phone',
  // Search & Book
  'home',
  'place-picker',
  'search-results',
  'trip-detail',
  'booking-confirmation',
  'save-route',
  // Manage Bookings
  'my-bookings',
  'booking-detail',
  'cancel-booking',
  'booking-pending',
  'time-change',
  // Take Trip
  'live-tracking',
  'boarding-code',
  'fare-breakdown',
  'rate-driver',
  'early-exit',
  'review-invite',
  // Manage Account
  'account',
  'edit-profile',
  'recurring-routes',
  'emergency-contacts',
  'driver-registration',
  'profile-detail',
  'change-password',
  'change-phone',
  'trust-score',
  'recurring-route-form',
  'driver-document-form',
  // Wallet & Payment
  'wallet',
  'top-up',
  'transactions',
  'pay-booking',
  'withdraw',
  'receipts',
  'receipt-detail',
  // Notifications
  'notifications',
  'corider-approval',
  // Trip Support
  'trip-history',
  'chat',
  'sos',
  'report-issue',
  'messages',
  // Create Trip
  'create-trip',
  'route-stops',
  'seats-pricing',
  'route-preview',
  'repeat-schedule',
  'series-conflicts',
  'emergency-contact-gate',
  'driver-gate',
  // Manage Trips
  'my-trips',
  'booking-requests',
  'edit-trip',
  'cancel-trip',
  'driver-trip-detail',
  'reject-reason',
  // Run Trip
  'active-trip',
  'navigation',
  'pickup-checkin',
  'no-show',
  'dropoff',
  'trip-summary',
  'rate-passengers',
  'start-trip',
  'rest-stop',
  'breakdown',
  'mark-paid',
  // Vehicles & Earnings
  'my-vehicles',
  'earnings',
  'vehicle-form',
] as const;

export type PrototypeScreenId = (typeof PROTOTYPE_SCREEN_IDS)[number];

export function isPrototypeScreenId(value: string): value is PrototypeScreenId {
  return (PROTOTYPE_SCREEN_IDS as readonly string[]).includes(value);
}

/** Navigate between prototype screens without touching product routes. */
export function useGo() {
  const router = useRouter();
  return useCallback(
    (id: PrototypeScreenId, mode: 'push' | 'replace' = 'push') => {
      const href = `/prototype/${id}` as const;
      if (mode === 'replace') router.replace(href);
      else router.push(href);
    },
    [router],
  );
}
