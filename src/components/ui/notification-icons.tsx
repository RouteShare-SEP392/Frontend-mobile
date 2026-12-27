/* eslint-disable routeshare/design-tokens */
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import type { InboxItem } from '@/types/notification-inbox';

const green = '#176049';
const mint = '#68C4A1';
const light = '#F4FFF9';

const artwork = {
  bell: (
    <>
      <Path d="M10 23h16l-2-4v-4a6 6 0 0 0-12 0v4z" fill={green} />
      <Circle cx={18} cy={25} r={2} fill={mint} />
    </>
  ),
  calendar: (
    <>
      <Path d="M9 12h18v14H9z" fill="#4566A0" />
      <Path d="M9 15h18v9H9z" fill={light} />
      <Path d="M13 10v5m10-5v5" stroke="#9CB8E5" strokeWidth={2} />
      <Path d="m14 20 2 2 6-4" stroke="#4566A0" strokeWidth={2} fill="none" />
    </>
  ),
  car: (
    <>
      <Path d="m8 20 4-7h10l6 7v5H8z" fill="#287393" />
      <Path d="m12 19 2-4h7l4 4z" fill="#9ED5E9" />
      <Path d="M9 21h18" stroke={light} strokeWidth={2} />
      <Circle cx={12} cy={25} r={2} fill="#287393" />
      <Circle cx={24} cy={25} r={2} fill="#287393" />
    </>
  ),
  alert: (
    <>
      <Path
        d="m8 24 8-14a2.3 2.3 0 0 1 4 0l8 14a1.8 1.8 0 0 1-1.5 2.7h-17A1.8 1.8 0 0 1 8 24z"
        fill="#AE5033"
      />
      <Path d="M18 14v5" stroke={light} strokeWidth={2} strokeLinecap="round" />
      <Circle cx={18} cy={23} r={1} fill={light} />
    </>
  ),
  check: (
    <>
      <Circle cx={18} cy={18} r={9} fill={green} />
      <Path
        d="m13 18 3 3 7-7"
        stroke={light}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  clock: (
    <>
      <Circle cx={18} cy={18} r={9} fill="#8C591E" />
      <Circle cx={18} cy={18} r={6.5} fill={light} />
      <Path d="M18 13v5l3 2" fill="none" stroke="#8C591E" strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
  flag: (
    <>
      <Path d="M12 26V10" stroke={green} strokeWidth={2} strokeLinecap="round" />
      <Path d="M13 10h13l-3 4 3 4H13z" fill={green} />
      <Path d="M13 10h5v4h-5zm5 4h5v4h-5z" fill={mint} />
    </>
  ),
  board: (
    <>
      <Path d="M15 10h11v16H15" fill={mint} />
      <Path d="M25 26V10H15v4m0 8v4" fill="none" stroke={green} strokeWidth={2} />
      <Path
        d="M8 18h12m-4-4 4 4-4 4"
        fill="none"
        stroke={green}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  pin: (
    <>
      <Path d="M18 27c-3-4-8-8-8-12a8 8 0 0 1 16 0c0 4-5 8-8 12z" fill="#A74C43" />
      <Circle cx={18} cy={15} r={3} fill={light} />
    </>
  ),
  message: (
    <>
      <Path d="M9 12h18v12H16l-5 3v-3H9z" fill="#346C83" />
      <Path d="M13 16h10m-10 4h7" stroke={light} strokeWidth={1.5} strokeLinecap="round" />
    </>
  ),
  wallet: (
    <>
      <Path d="m10 14 12-5 3 7H10z" fill="#BDA8E9" />
      <Path d="M8 14h19v12H8z" fill="#634E91" />
      <Path d="M21 17h7v6h-7z" fill="#BDA8E9" />
      <Circle cx={23} cy={20} r={1} fill="#634E91" />
    </>
  ),
};

type NotificationGlyph = keyof typeof artwork;

const eventIcons: Partial<Record<string, NotificationGlyph>> = {
  'booking.requested': 'calendar',
  'booking.confirmed': 'check',
  'booking.arrived': 'pin',
  'booking.boarded': 'board',
  'booking.alighted': 'flag',
  'booking.completed': 'flag',
  'booking.receipt_confirmed': 'wallet',
  'wallet.booking_settled': 'wallet',
  'wallet.booking_cash_fallback': 'wallet',
  'wallet.booking_switched_to_cash': 'wallet',
  'wallet.topup_credited': 'wallet',
  'wallet.withdrawal_succeeded': 'wallet',
  'wallet.withdrawal_released': 'wallet',
  'booking.unpaid_reported': 'wallet',
  'booking.early_dropoff_requested': 'pin',
  'booking.early_dropoff_accepted': 'pin',
  'driver.document.approved': 'check',
  'vehicle.document.approved': 'check',
  'driver.document.rejected': 'alert',
  'vehicle.document.rejected': 'alert',
  'booking.cancelled': 'alert',
  'booking.rejected': 'alert',
  'booking.absence_reported': 'alert',
  'booking.expired': 'clock',
  'booking.schedule_changed': 'calendar',
  'trip.started': 'car',
  'trip.completed': 'flag',
  'trip.cancelled': 'alert',
  'trip.interrupted': 'alert',
  'trip.departure.reminder': 'clock',
  'trip.expired': 'clock',
  'booking.chat.message': 'message',
  'enrollment.chat.message': 'message',
};

function notificationGlyph(item: InboxItem): NotificationGlyph {
  return (
    (item.notificationType ? eventIcons[item.notificationType] : undefined) ??
    (item.recurringEnrollmentId || item.recurringTemplateId || item.recurringManagementId
      ? 'calendar'
      : item.tripId
        ? 'car'
        : item.bookingId
          ? 'calendar'
          : 'bell')
  );
}

export function NotificationIcon({ item }: { item: InboxItem }) {
  const glyph = notificationGlyph(item);
  return (
    <Svg width={40} height={40} viewBox="0 0 36 36" accessible={false}>
      <Circle cx={18} cy={18} r={17} fill={glyph === 'alert' ? '#FBE7DB' : '#F2F3F4'} />
      <Ellipse cx={18} cy={28} rx={10} ry={1.6} fill={green} opacity={0.12} />
      {artwork[glyph]}
    </Svg>
  );
}
