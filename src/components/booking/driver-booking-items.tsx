import { pickupWithoutSharedCity, withoutRepeatedCity } from '@/lib/booking-address-display';
import { WalletHistory } from '@/components/payment/wallet-history';
import { Button } from '@/components/ui/button';
import { formatVietnamDisplayTimestamp, formatVietnamTimeHm } from '@/lib/trip-calendar';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { BookingIncidentAction } from '@/features/booking-chat/booking-incident-action';
import { BookingChatHistoryLink, BookingChatLink } from '@/features/booking-chat/booking-chat-link';
import React, { useState } from 'react';
import { Text, View, StyleSheet, Pressable } from 'react-native';
import type { BookingApi } from '@/types/booking-api';
import type { DriverTripSummary } from '@/types/driver-trip-summary';
import { colors } from '@/theme/colors';
import { BookingPaymentPanel } from './booking-payment-panel';
import { RepeatPassengerAction } from './repeat-passenger-action';
import { collectionLabel, moneyLabel } from '@/lib/fare-breakdown';
import { dropoffTimeLabel } from '@/lib/dropoff-time-label';
import { bookingStatusCopy, hasConfirmedBooking } from '@/lib/booking-status-copy';
import { RecurringBadge } from '@/components/ui/primitives';
export function BookingEstimatedFare({ amount, seats }: { amount: string | null; seats: number }) {
  return (
    <View style={styles.fareRow} accessibilityLabel={`Tổng chi phí dự kiến cho ${seats} chỗ`}>
      <Text style={styles.fareLabel}>Khách dự kiến trả</Text>
      <Text style={styles.fareAmount}>{moneyLabel(amount)}</Text>
    </View>
  );
}

const time = (value: string) => formatVietnamDisplayTimestamp(value);

/** "hẹn 02:55 · đã đón 02:58"; entries without a recorded time are dropped. */
function timesLine(parts: [string, string | null | undefined][]): string | null {
  const shown = parts
    .filter(([, value]) => value && Number.isFinite(Date.parse(value)))
    .map(([label, value]) => `${label} ${formatVietnamTimeHm(value)}`);
  return shown.length ? shown.join(' · ') : null;
}
function Point({
  label,
  address,
  at,
  last = false,
  accent = colors.primary,
}: {
  label: string;
  address: string;
  at?: string;
  last?: boolean;
  accent?: string;
}) {
  return (
    <View style={styles.point}>
      <View style={styles.track}>
        <View style={[styles.dot, { backgroundColor: accent }, last && styles.endDot]} />
        {!last && <View style={styles.line} />}
      </View>
      <View style={[styles.pointText, !last && styles.pointSpace]}>
        <Text style={styles.caption}>
          {label}
          {at ? ` · ${time(at)}` : ''}
        </Text>
        <Text style={styles.address}>{address}</Text>
      </View>
    </View>
  );
}
export function ConfirmedPassengerItem({
  booking,
  historical = false,
  historyLayout = false,
  showReport = false,
  initiallyExpanded = false,
}: {
  booking: BookingApi;
  historical?: boolean;
  historyLayout?: boolean;
  showReport?: boolean;
  initiallyExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const [showWalletFees, setShowWalletFees] = useState(false);
  const passengerName = booking.passengerDisplayName || 'Hành khách';
  const dropoffTiming = dropoffTimeLabel(booking.plannedDropoffTime, booking.alightedAt);
  if (historical) {
    const cancelled = booking.status === 'CANCELLED';
    const showCollection = !cancelled && (!historyLayout || booking.collectionState === 'RECEIVED');
    const statusLine = cancelled ? 'Đã hủy' : showCollection ? collectionLabel(booking, true) : '';
    const reportable = Boolean(booking.alightedAt) || (cancelled && hasConfirmedBooking(booking));
    const pickupTimes = timesLine([
      ['hẹn', booking.plannedPickupTime],
      ['đã đón', booking.boardedAt],
    ]);
    const dropoffTimes = timesLine([
      ['dự kiến', booking.plannedDropoffTime],
      ['thực tế', booking.alightedAt],
    ]);
    return (
      <View style={styles.item}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Chi tiết khách ${passengerName}`}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(!expanded)}
          style={{ minHeight: 44 }}
        >
          <View style={styles.heading}>
            <Text style={styles.name}>
              {passengerName} · {booking.seatsBooked} chỗ
            </Text>
            <View style={styles.headingEnd}>
              <Icon icon={expanded ? ChevronUp : ChevronDown} size="md" tone="muted" />
            </View>
          </View>
          {statusLine ? <Text style={styles.caption}>{statusLine}</Text> : null}
          <Text style={styles.address} numberOfLines={2}>
            {pickupWithoutSharedCity(
              booking.pickupMeetingLabel || 'Điểm đón trên tuyến',
              booking.dropoffMeetingLabel,
            )}{' '}
            → {withoutRepeatedCity(booking.dropoffMeetingLabel || 'Điểm trả trên tuyến')}
          </Text>
        </Pressable>
        {showReport && reportable ? (
          <BookingIncidentAction
            bookingId={booking.id}
            listRow
            postTrip={hasConfirmedBooking(booking)}
            label={`Báo cáo sự cố · ${passengerName}`}
          />
        ) : null}
        {expanded && (
          <View style={styles.details}>
            {!!booking.alightedAt && <RepeatPassengerAction bookingId={booking.id} />}
            <BookingChatHistoryLink bookingId={booking.id} />
            {!historyLayout ? <BookingIncidentAction bookingId={booking.id} /> : null}
            <Text style={styles.address}>{bookingStatusCopy(booking)}</Text>
            {pickupTimes ? <Text style={styles.caption}>Đón: {pickupTimes}</Text> : null}
            {dropoffTimes ? <Text style={styles.caption}>Trả: {dropoffTimes}</Text> : null}
            {dropoffTiming && <Text style={styles.caption}>{dropoffTiming}</Text>}
            {!cancelled && booking.fareStatus === 'FINALIZED' && (
              <BookingPaymentPanel
                booking={booking}
                isOwnerDriver
                showOutstandingBadge={!historyLayout}
              />
            )}
            {historyLayout && booking.collectionState === 'RECEIVED' && !cancelled ? (
              <>
                <Button variant="ghost" onPress={() => setShowWalletFees((visible) => !visible)}>
                  {showWalletFees ? 'Ẩn bút toán ví' : 'Xem bút toán ví'}
                </Button>
                {showWalletFees ? <WalletHistory bookingId={booking.id} /> : null}
              </>
            ) : null}
            <Text selectable style={styles.code}>
              Mã đặt chỗ · {booking.bookingCode}
            </Text>
          </View>
        )}
      </View>
    );
  }
  return (
    <View style={styles.item}>
      <View style={styles.heading}>
        <View style={styles.passenger}>
          <Text style={[styles.name, styles.passengerName]}>{passengerName}</Text>
          <View style={styles.passengerBadges}>
            <Text style={styles.seats}>{booking.seatsBooked} chỗ</Text>
            {booking.recurringEnrollment && <RecurringBadge label="Khách định kỳ" />}
          </View>
        </View>
        {booking.status === 'CONFIRMED' && !booking.alightedAt ? (
          <BookingChatLink
            bookingId={booking.id}
            label={`Nhắn tin với ${passengerName}`}
            iconOnly
          />
        ) : null}
      </View>
      {!!booking.alightedAt && <RepeatPassengerAction bookingId={booking.id} />}
      {(booking.alightedAt || booking.status === 'CANCELLED') && hasConfirmedBooking(booking) ? (
        <BookingIncidentAction bookingId={booking.id} listRow postTrip />
      ) : null}
      {booking.fareStatus === 'FINALIZED' && booking.supportsDropoffSettlement ? (
        <BookingPaymentPanel booking={booking} isOwnerDriver />
      ) : (
        <BookingEstimatedFare amount={booking.estimatedTotalAmount} seats={booking.seatsBooked} />
      )}
      <View style={styles.journey}>
        <Point
          label="Đón"
          address={pickupWithoutSharedCity(
            booking.pickupMeetingLabel || 'Điểm đón trên tuyến',
            booking.dropoffMeetingLabel,
          )}
          at={booking.plannedPickupTime}
          accent={colors.info}
        />
        <Point
          label="Trả"
          address={withoutRepeatedCity(booking.dropoffMeetingLabel || 'Điểm trả trên tuyến')}
          at={booking.plannedDropoffTime}
          accent={colors.info}
          last
        />
      </View>
      <Text selectable style={styles.code}>
        Mã đặt chỗ · {booking.bookingCode}
      </Text>
    </View>
  );
}
export function SeatIntervalItem({
  interval,
  total,
}: {
  interval: DriverTripSummary['intervals'][number];
  total: number;
}) {
  const full = interval.availableSeats <= 0;
  return (
    <View style={[styles.item, styles.interval]}>
      <View style={styles.route}>
        <Point label="Từ" address={interval.fromLabel} />
        <Point label="Đến" address={interval.toLabel} last />
      </View>
      <View
        accessible
        accessibilityLabel={full ? 'Hết ghế' : `Còn ${interval.availableSeats}/${total} ghế trống`}
        style={[styles.capacity, full && styles.full]}
      >
        <Text style={[styles.capacityNumber, full && styles.fullText]}>
          {full ? 'Hết ghế' : `${interval.availableSeats}/${total}`}
        </Text>
        {!full && <Text style={styles.capacityCaption}>ghế trống</Text>}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  item: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 16,
    marginTop: 12,
    paddingBottom: 4,
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12, justifyContent: 'space-between' },
  headingEnd: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  details: { gap: 6, marginTop: 8 },
  name: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text, lineHeight: 21 },
  passenger: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  passengerName: { flexShrink: 1 },
  passengerBadges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  seats: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.info,
    backgroundColor: colors.infoSoft,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  fareRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 10,
    rowGap: 4,
    marginTop: 10,
  },
  fareLabel: { fontSize: 12, lineHeight: 18, color: colors.textSecondary },
  fareAmount: { fontSize: 14, lineHeight: 20, fontWeight: '700', color: colors.text },
  journey: { marginTop: 14 },
  point: { flexDirection: 'row', gap: 9 },
  track: { width: 10, alignItems: 'center', paddingTop: 5 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primary },
  endDot: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.textSecondary },
  line: { width: 1, flex: 1, backgroundColor: colors.border, marginTop: 4, marginBottom: 2 },
  pointText: { flex: 1 },
  pointSpace: { paddingBottom: 12 },
  caption: { fontSize: 11, lineHeight: 17, color: colors.textSecondary },
  address: { fontSize: 13, lineHeight: 20, color: colors.text, marginTop: 2 },
  code: {
    fontSize: 10,
    lineHeight: 16,
    color: colors.textSecondary,
    marginTop: 12,
    marginLeft: 19,
  },
  interval: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  route: { flex: 1 },
  capacity: {
    minWidth: 66,
    maxWidth: 90,
    paddingHorizontal: 9,
    paddingVertical: 12,
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    alignItems: 'center',
  },
  capacityNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    fontVariant: ['tabular-nums'],
  },
  capacityCaption: { fontSize: 10, color: colors.primary, marginTop: 3 },
  full: { backgroundColor: colors.dangerSoft },
  fullText: { fontSize: 13, color: colors.danger },
});
