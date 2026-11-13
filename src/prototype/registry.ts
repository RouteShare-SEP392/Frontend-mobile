import type { ComponentType } from 'react';
import type { PrototypeScreenId } from './navigation';
// Design system
import { DesignSystemScreen } from './screens/design-system/design-system';
import { ArtIconsScreen } from './screens/design-system/art-icons';
import { UberIconsScreen } from './screens/design-system/uber-icons';
// Authentication
import { OnboardingScreen } from './screens/auth/onboarding';
import { SignUpScreen } from './screens/auth/sign-up';
import { OtpScreen } from './screens/auth/otp';
import { LoginScreen } from './screens/auth/login';
import { ForgotPasswordScreen } from './screens/auth/forgot-password';
import { ResetPasswordScreen } from './screens/auth/reset-password';
import { GoogleOnboardingScreen } from './screens/auth/google-onboarding';
import { VerifyPhoneScreen } from './screens/auth/verify-phone';
// Search & Book
import { HomeScreen } from './screens/search/home';
import { PlacePickerScreen } from './screens/search/place-picker';
import { SearchResultsScreen } from './screens/search/search-results';
import { TripDetailScreen } from './screens/search/trip-detail';
import { BookingConfirmationScreen } from './screens/search/booking-confirmation';
import { SaveRouteModal } from './screens/search/save-route';
// Manage Bookings
import { MyBookingsScreen } from './screens/bookings/my-bookings';
import { BookingDetailScreen } from './screens/bookings/booking-detail';
import { CancelBookingScreen } from './screens/bookings/cancel-booking';
import { BookingPendingScreen } from './screens/bookings/booking-pending';
import { TimeChangeScreen } from './screens/bookings/time-change';
// Take Trip
import { LiveTrackingScreen } from './screens/take-trip/live-tracking';
import { BoardingCodeScreen } from './screens/take-trip/boarding-code';
import { FareBreakdownScreen } from './screens/take-trip/fare-breakdown';
import { RateDriverScreen } from './screens/take-trip/rate-driver';
import { EarlyExitModal } from './screens/take-trip/early-exit';
import { ReviewInviteModal } from './screens/take-trip/review-invite';
// Manage Account
import { AccountScreen } from './screens/account/account';
import { EditProfileScreen } from './screens/account/edit-profile';
import { RecurringRoutesScreen } from './screens/account/recurring-routes';
import { EmergencyContactsScreen } from './screens/account/emergency-contacts';
import { DriverRegistrationScreen } from './screens/account/driver-registration';
import { ProfileDetailScreen } from './screens/account/profile-detail';
import { ChangePasswordScreen } from './screens/account/change-password';
import { ChangePhoneScreen } from './screens/account/change-phone';
import { TrustScoreScreen } from './screens/account/trust-score';
import { RecurringRouteFormScreen } from './screens/account/recurring-route-form';
import { DriverDocumentFormScreen } from './screens/account/driver-document-form';
// Wallet & Payment
import { WalletScreen } from './screens/wallet/wallet';
import { TopUpScreen } from './screens/wallet/top-up';
import { TransactionsScreen } from './screens/wallet/transactions';
import { PayBookingScreen } from './screens/wallet/pay-booking';
import { WithdrawScreen } from './screens/wallet/withdraw';
import { ReceiptsScreen } from './screens/wallet/receipts';
import { ReceiptDetailScreen } from './screens/wallet/receipt-detail';
// Notifications
import { NotificationsScreen } from './screens/notifications/notifications';
import { CoriderApprovalScreen } from './screens/notifications/corider-approval';
// Trip Support
import { TripHistoryScreen } from './screens/support/trip-history';
import { ChatScreen } from './screens/support/chat';
import { SosScreen } from './screens/support/sos';
import { ReportIssueScreen } from './screens/support/report-issue';
import { MessagesScreen } from './screens/support/messages';
// Create Trip
import { CreateTripScreen } from './screens/create-trip/create-trip';
import { RouteStopsScreen } from './screens/create-trip/route-stops';
import { SeatsPricingScreen } from './screens/create-trip/seats-pricing';
import { RoutePreviewScreen } from './screens/create-trip/route-preview';
import { RepeatScheduleScreen } from './screens/create-trip/repeat-schedule';
import { SeriesConflictsModal } from './screens/create-trip/series-conflicts';
import { EmergencyContactGateModal } from './screens/create-trip/emergency-contact-gate';
import { DriverGateModal } from './screens/create-trip/driver-gate';
// Manage Trips
import { MyTripsScreen } from './screens/manage-trips/my-trips';
import { BookingRequestsScreen } from './screens/manage-trips/booking-requests';
import { EditTripScreen } from './screens/manage-trips/edit-trip';
import { CancelTripScreen } from './screens/manage-trips/cancel-trip';
import { DriverTripDetailScreen } from './screens/manage-trips/driver-trip-detail';
import { RejectReasonModal } from './screens/manage-trips/reject-reason';
// Run Trip
import { ActiveTripScreen } from './screens/run-trip/active-trip';
import { NavigationScreen } from './screens/run-trip/navigation';
import { PickupCheckinScreen } from './screens/run-trip/pickup-checkin';
import { NoShowScreen } from './screens/run-trip/no-show';
import { DropoffScreen } from './screens/run-trip/dropoff';
import { TripSummaryScreen } from './screens/run-trip/trip-summary';
import { RatePassengersScreen } from './screens/run-trip/rate-passengers';
import { StartTripModal } from './screens/run-trip/start-trip';
import { RestStopModal } from './screens/run-trip/rest-stop';
import { BreakdownScreen } from './screens/run-trip/breakdown';
import { MarkPaidModal } from './screens/run-trip/mark-paid';
// Vehicles & Earnings
import { MyVehiclesScreen } from './screens/vehicles/my-vehicles';
import { EarningsScreen } from './screens/vehicles/earnings';
import { VehicleFormScreen } from './screens/vehicles/vehicle-form';

export const FLOWS = [
  'Design System',
  'Authentication',
  'Search & Book Trip',
  'Manage Bookings',
  'Take Trip',
  'Manage Account',
  'Wallet & Payment',
  'Notifications',
  'Trip Support',
  'Create Trip',
  'Manage Trips',
  'Run Trip',
  'Vehicles & Earnings',
] as const;

export type FlowName = (typeof FLOWS)[number];

export interface PrototypeEntry {
  /** Row in RouteShare_Screen_List.md: "#7" (SRS 3.1.2) or "B5" (supplement). */
  ref: string;
  title: string;
  flow: FlowName;
  kind: 'Screen' | 'Modal';
  component: ComponentType;
}

type Entry = [ref: string, title: string, component: ComponentType, kind?: 'Modal'];

function group(flow: FlowName, entries: Partial<Record<PrototypeScreenId, Entry>>) {
  return Object.fromEntries(
    Object.entries(entries).map(([id, entry]) => {
      const [ref, title, component, kind] = entry as Entry;
      return [id, { ref, title, flow, kind: kind ?? 'Screen', component }];
    }),
  ) as Partial<Record<PrototypeScreenId, PrototypeEntry>>;
}

/**
 * Completeness (every id in PROTOTYPE_SCREEN_IDS has exactly one entry) is
 * enforced by src/__tests__/prototype-registry.test.ts, not by this cast.
 */
export const PROTOTYPE_REGISTRY = {
  ...group('Design System', {
    'design-system': ['DS', 'Colours, icons & buttons', DesignSystemScreen],
    'art-icons': ['DS2', '2.5D icons (ArtIcon)', ArtIconsScreen],
    'uber-icons': ['DS3', 'Uber-style icons', UberIconsScreen],
  }),
  ...group('Authentication', {
    onboarding: ['#1', 'Onboarding', OnboardingScreen],
    'sign-up': ['#2', 'Sign Up', SignUpScreen],
    otp: ['#3', 'OTP Verification', OtpScreen],
    login: ['#4', 'Login', LoginScreen],
    'forgot-password': ['#5', 'Forgot Password', ForgotPasswordScreen],
    'reset-password': ['#6', 'Reset Password', ResetPasswordScreen],
    'google-onboarding': ['B1', 'Google Onboarding', GoogleOnboardingScreen],
    'verify-phone': ['B2', 'Verify Phone', VerifyPhoneScreen],
  }),
  ...group('Search & Book Trip', {
    home: ['#7', 'Home (Trip Search)', HomeScreen],
    'place-picker': ['#8', 'Pick-up / Drop-off Picker', PlacePickerScreen],
    'search-results': ['#9', 'Search Results', SearchResultsScreen],
    'trip-detail': ['#10', 'Trip Detail', TripDetailScreen],
    'booking-confirmation': ['#11', 'Booking Confirmation', BookingConfirmationScreen],
    'save-route': ['B5', 'Save Recurring Route', SaveRouteModal, 'Modal'],
  }),
  ...group('Manage Bookings', {
    'my-bookings': ['#12', 'My Bookings', MyBookingsScreen],
    'booking-detail': ['#13', 'Booking Detail', BookingDetailScreen],
    'cancel-booking': ['#14', 'Cancel Booking', CancelBookingScreen],
    'booking-pending': ['B6', 'Booking Pending', BookingPendingScreen],
    'time-change': ['B7', 'Confirm Departure Time Change', TimeChangeScreen],
  }),
  ...group('Take Trip', {
    'live-tracking': ['#15', 'Live Tracking Map', LiveTrackingScreen],
    'boarding-code': ['#16', 'Boarding Code (PIN / QR)', BoardingCodeScreen],
    'fare-breakdown': ['#17', 'Fare Breakdown', FareBreakdownScreen],
    'rate-driver': ['#18', 'Rate Driver', RateDriverScreen],
    'early-exit': ['B8', 'Early Exit', EarlyExitModal, 'Modal'],
    'review-invite': ['B9', 'Review Invitation', ReviewInviteModal, 'Modal'],
  }),
  ...group('Manage Account', {
    account: ['#19', 'Account', AccountScreen],
    'edit-profile': ['#20', 'Edit Profile', EditProfileScreen],
    'recurring-routes': ['#21', 'Recurring Routes', RecurringRoutesScreen],
    'emergency-contacts': ['#22', 'Emergency Contacts', EmergencyContactsScreen],
    'driver-registration': ['#23', 'Driver Registration', DriverRegistrationScreen],
    'profile-detail': ['B10', 'Profile Detail', ProfileDetailScreen],
    'change-password': ['B11', 'Change Password', ChangePasswordScreen],
    'change-phone': ['B12', 'Change Phone Number', ChangePhoneScreen],
    'trust-score': ['B13', 'Trust Score', TrustScoreScreen],
    'recurring-route-form': ['B14', 'Recurring Route Form', RecurringRouteFormScreen],
    'driver-document-form': ['B15', 'Driver Document Form', DriverDocumentFormScreen],
  }),
  ...group('Wallet & Payment', {
    wallet: ['#24', 'Wallet', WalletScreen],
    'top-up': ['#25', 'Top Up', TopUpScreen],
    transactions: ['#26', 'Transaction History', TransactionsScreen],
    'pay-booking': ['B16', 'Pay for Booking', PayBookingScreen],
    withdraw: ['B17', 'Withdraw', WithdrawScreen],
    receipts: ['B18', 'Receipts & Settlement History', ReceiptsScreen],
    'receipt-detail': ['B19', 'Receipt Detail', ReceiptDetailScreen],
  }),
  ...group('Notifications', {
    notifications: ['#27', 'Notifications', NotificationsScreen],
    'corider-approval': ['#28', 'Co-rider Approval', CoriderApprovalScreen],
  }),
  ...group('Trip Support', {
    'trip-history': ['#29', 'Trip History', TripHistoryScreen],
    chat: ['#30', 'Chat', ChatScreen],
    sos: ['#31', 'Emergency (SOS)', SosScreen],
    'report-issue': ['#32', 'Report an Issue', ReportIssueScreen],
    messages: ['B20', 'Messages', MessagesScreen],
  }),
  ...group('Create Trip', {
    'create-trip': ['#33', 'Create Trip', CreateTripScreen],
    'route-stops': ['#34', 'Route & Stops', RouteStopsScreen],
    'seats-pricing': ['#35', 'Seats & Pricing', SeatsPricingScreen],
    'route-preview': ['#36', 'Route Preview', RoutePreviewScreen],
    'repeat-schedule': ['#37', 'Repeat Schedule', RepeatScheduleScreen],
    'series-conflicts': ['B21', 'Recurring Series Conflicts', SeriesConflictsModal, 'Modal'],
    'emergency-contact-gate': ['B29', 'Emergency Contact Gate', EmergencyContactGateModal, 'Modal'],
    'driver-gate': ['B30', 'Driver Required Gate', DriverGateModal, 'Modal'],
  }),
  ...group('Manage Trips', {
    'my-trips': ['#38', 'My Trips', MyTripsScreen],
    'booking-requests': ['#39', 'Booking Requests', BookingRequestsScreen],
    'edit-trip': ['#40', 'Edit Trip', EditTripScreen],
    'cancel-trip': ['#41', 'Cancel Trip', CancelTripScreen],
    'driver-trip-detail': ['B22', 'Driver Trip Detail', DriverTripDetailScreen],
    'reject-reason': ['B23', 'Reject Booking Reason', RejectReasonModal, 'Modal'],
  }),
  ...group('Run Trip', {
    'active-trip': ['#42', 'Active Trip', ActiveTripScreen],
    navigation: ['#43', 'Navigation Map', NavigationScreen],
    'pickup-checkin': ['#44', 'Pick-up Check-in', PickupCheckinScreen],
    'no-show': ['#45', 'Mark No-show', NoShowScreen],
    dropoff: ['#46', 'Drop-off Confirmation', DropoffScreen],
    'trip-summary': ['#47', 'Trip Summary', TripSummaryScreen],
    'rate-passengers': ['#48', 'Rate Passengers', RatePassengersScreen],
    'start-trip': ['B24', 'Start Trip Confirmation', StartTripModal, 'Modal'],
    'rest-stop': ['B25', 'Rest Stop Check-in / out', RestStopModal, 'Modal'],
    breakdown: ['B26', 'Vehicle Breakdown Report', BreakdownScreen],
    'mark-paid': ['B27', 'Mark Paid', MarkPaidModal, 'Modal'],
  }),
  ...group('Vehicles & Earnings', {
    'my-vehicles': ['#49', 'My Vehicles', MyVehiclesScreen],
    earnings: ['#50', 'Earnings History', EarningsScreen],
    'vehicle-form': ['B28', 'Add / Edit Vehicle', VehicleFormScreen],
  }),
} as Record<PrototypeScreenId, PrototypeEntry>;
