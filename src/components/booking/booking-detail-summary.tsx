import { appointmentChangeLabel } from '@/lib/appointment-change';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetailStop } from '@/types/trip-detail';
import { bookingStatusCopy } from '@/lib/booking-status-copy';
import { bookingRests } from '@/lib/booking-rests';
import { formatRecordedVnd } from '@/lib/cost-estimate';
import { tripDateWeekdayLabel, formatVietnamDisplayDate } from '@/lib/trip-calendar';
import { colors, semanticColors } from '@/theme/colors';
import { BookingDriverCard } from './booking-driver-card';
import { BookingChatLink } from '@/features/booking-chat/booking-chat-link';
import { RouteMarker } from '@/components/common/route-marker';
import { Badge, type BadgeTone } from '@/components/ui/primitives';

const status: Record<BookingApi['status'], { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Chờ tài xế duyệt', tone: 'warning' },
  CONFIRMED: { label: 'Đã xác nhận', tone: 'brand' },
  COMPLETED: { label: 'Hoàn thành', tone: 'neutral' },
  REJECTED: { label: 'Bị từ chối', tone: 'danger' },
  CANCELLED: { label: 'Đã hủy', tone: 'danger' },
  EXPIRED: { label: 'Hết hạn', tone: 'neutral' },
};
const zone = { timeZone: 'Asia/Ho_Chi_Minh' };
const time = (value: string) =>
  new Date(value).toLocaleTimeString('vi-VN', {
    ...zone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
const day = (value: string) => formatVietnamDisplayDate(value);

function JourneyRow({
  at,
  startDay,
  title,
  address,
  detail,
  color,
  markerKind,
  restIndex,
  last = false,
}: {
  at: string;
  startDay: string;
  title: string;
  address: string;
  detail?: string;
  color: string;
  markerKind: 'origin' | 'rest' | 'destination';
  restIndex?: number;
  last?: boolean;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.timeColumn}>
        <Text style={styles.time}>{time(at)}</Text>
        {day(at) !== startDay && <Text style={styles.small}>{day(at)}</Text>}
      </View>
      <View style={styles.track}>
        {!last && <View pointerEvents="none" style={styles.line} />}
        <RouteMarker
          kind={markerKind}
          index={restIndex}
          smallDot={markerKind === 'origin'}
          surfaceColor="transparent"
        />
      </View>
      <View style={[styles.milestone, last && styles.lastMilestone]}>
        <Text style={[styles.milestoneTitle, { color }]}>{title}</Text>
        <Text style={styles.address}>{address}</Text>
        {detail && <Text style={styles.detail}>{detail}</Text>}
      </View>
    </View>
  );
}

export function BookingDetailSummary({
  booking,
  stops,
  driverAvatarUrl,
  driverStats,
  vehiclePhotoUrl,
  vehicleType,
}: {
  booking: BookingApi;
  stops: TripDetailStop[];
  driverAvatarUrl?: string | null;
  driverStats?: React.ComponentProps<typeof BookingDriverCard>['driverStats'];
  vehiclePhotoUrl?: string | null;
  vehicleType?: string | null;
}) {
  const finalized = booking.fareStatus === 'FINALIZED';
  const state =
    booking.alightedAt && booking.status === 'CONFIRMED'
      ? { ...status.CONFIRMED, label: 'Đã xuống xe' }
      : status[booking.status];
  const rests = bookingRests(stops, booking.plannedPickupTime, booking.plannedDropoffTime);
  const pickupDay = day(booking.plannedPickupTime);
  const name = booking.driverDisplayName || 'Tài xế RouteShare';
  const rawAmount = finalized ? booking.totalAmount : booking.estimatedTotalAmount;
  const amount = rawAmount == null ? null : Number(rawAmount);
  const deadline = booking.expiresAt;
  const showStatusCopy = booking.status !== 'CONFIRMED' || !!booking.alightedAt;
  const statusNote =
    booking.alightedAt && booking.status === 'CONFIRMED'
      ? booking.supportsDropoffSettlement
        ? 'Tài xế đã xác nhận bạn xuống xe.'
        : 'Chi phí sẽ được chốt khi kết thúc chuyến.'
      : booking.status === 'PENDING'
        ? 'Yêu cầu chưa giữ chỗ.'
        : bookingStatusCopy(booking);

  return (
    <>
      <View style={styles.card}>
        <View style={styles.topSummaryRow}>
          <Badge label={state.label} tone={state.tone} variant="outline" />
          <View style={styles.fareInline}>
            <Text style={styles.fareInlineLabel}>Chi phí:</Text>
            <Text style={styles.fareInlineValue}>
              {amount != null && Number.isFinite(amount)
                ? finalized
                  ? formatRecordedVnd(amount)
                  : `${formatRecordedVnd(amount)} (dự kiến)`
                : 'Chưa có ước tính'}
            </Text>
          </View>
        </View>
        {showStatusCopy && <Text style={styles.statusCopy}>{statusNote}</Text>}
        {booking.status === 'PENDING' && deadline && (
          <View style={styles.deadline}>
            <Text style={styles.deadlineTitle}>
              Tài xế cần duyệt trước {time(deadline)}
              {day(deadline) !== pickupDay ? ` · ${day(deadline)}` : ''}
            </Text>
            <Text style={styles.deadlineCopy}>Yêu cầu tự hết hạn nếu chưa được duyệt.</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>Hành trình của bạn</Text>
          <View style={styles.seats}>
            <Text style={styles.seatsText}>{booking.seatsBooked} chỗ</Text>
          </View>
        </View>
        <Text style={styles.journeyDate}>{tripDateWeekdayLabel(booking.plannedPickupTime)}</Text>
        <JourneyRow
          at={booking.plannedPickupTime}
          startDay={pickupDay}
          title="Giờ hẹn đón"
          address={booking.pickupLabel}
          color={colors.primary}
          markerKind="origin"
        />
        {appointmentChangeLabel(booking.plannedPickupTime, booking.originalAcceptedPickupTime) && (
          <Text style={styles.note}>
            {appointmentChangeLabel(booking.plannedPickupTime, booking.originalAcceptedPickupTime)}
          </Text>
        )}
        {rests.map((stop, idx) => (
          <JourneyRow
            key={stop.id}
            at={stop.plannedArrivalTime}
            startDay={pickupDay}
            title="Điểm nghỉ"
            address={stop.stopName || stop.stopAddress}
            detail={`Đến ${time(stop.plannedArrivalTime)} · Rời ${time(stop.plannedDepartureTime)}${day(stop.plannedDepartureTime) !== day(stop.plannedArrivalTime) ? ` · ${day(stop.plannedDepartureTime)}` : ''}`}
            color={semanticColors['warning-strong']}
            markerKind="rest"
            restIndex={idx + 1}
          />
        ))}
        <JourneyRow
          at={booking.plannedDropoffTime}
          startDay={pickupDay}
          title="Dự kiến trả bạn"
          address={booking.dropoffLabel}
          color={colors.danger}
          markerKind="destination"
          last
        />
        <Text style={styles.note}>Thời gian dự kiến đã tính các điểm nghỉ trong lịch trình.</Text>
      </View>

      <BookingDriverCard
        name={name}
        driverAction={
          booking.status === 'CONFIRMED' ? (
            <BookingChatLink bookingId={booking.id} iconOnly />
          ) : null
        }
        vehicleLabel={booking.vehicleLabel}
        vehiclePlate={booking.vehiclePlate}
        avatarUrl={driverAvatarUrl}
        driverStats={driverStats}
        vehiclePhotoUrl={vehiclePhotoUrl}
        vehicleType={vehicleType}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topSummaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  fareInline: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  fareInlineLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  fareInlineValue: { fontSize: 14, color: colors.primaryDark, fontWeight: '700' },
  statusCopy: { fontSize: 14, lineHeight: 20, color: colors.text, marginTop: 10 },
  deadline: { backgroundColor: colors.warningSoft, borderRadius: 12, padding: 12, marginTop: 14 },
  deadlineTitle: {
    color: semanticColors['warning-strong'],
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '600',
  },
  deadlineCopy: {
    color: semanticColors['warning-strong'],
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3,
  },
  code: { fontSize: 11, lineHeight: 17, color: colors.textSecondary, marginTop: 14 },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heading: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.text },
  seats: {
    backgroundColor: colors.primarySoft,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  seatsText: { fontSize: 12, fontWeight: '600', color: colors.primary },
  journeyDate: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginTop: 6,
    marginBottom: 18,
  },
  row: { flexDirection: 'row', alignItems: 'stretch' },
  timeColumn: { width: 52, paddingTop: 1 },
  time: { color: colors.text, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  track: { width: 24, alignItems: 'center', position: 'relative' },
  line: {
    position: 'absolute',
    left: 11.5,
    top: 16,
    bottom: -4,
    width: 1,
    backgroundColor: colors.borderStrong,
  },
  milestone: { flex: 1, paddingLeft: 6, paddingBottom: 24 },
  lastMilestone: { paddingBottom: 0 },
  milestoneTitle: { fontSize: 13, lineHeight: 20, fontWeight: '700' },
  address: { fontSize: 14, lineHeight: 21, color: colors.text, marginTop: 4 },
  detail: { fontSize: 12, lineHeight: 19, color: colors.textSecondary, marginTop: 6 },
  note: { fontSize: 12, lineHeight: 18, color: colors.textSecondary, marginTop: 14 },
  small: { fontSize: 11, lineHeight: 17, color: colors.textSecondary },
});
