import { appointmentChangeLabel } from '@/lib/appointment-change';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetailStop } from '@/types/trip-detail';
import { bookingStatusCopy } from '@/lib/booking-status-copy';
import { bookingRests } from '@/lib/booking-rests';
import { formatVnd } from '@/lib/cost-estimate';
import { colors, semanticColors } from '@/theme/colors';
import { BookingDriverCard } from './booking-driver-card';

const status: Record<BookingApi['status'], { label: string; color: string; background: string }> = {
  PENDING: {
    label: 'Chờ tài xế duyệt',
    color: semanticColors['warning-strong'],
    background: colors.warningSoft,
  },
  CONFIRMED: { label: 'Đã xác nhận', color: colors.primary, background: colors.primarySoft },
  COMPLETED: { label: 'Hoàn thành', color: colors.primary, background: colors.primarySoft },
  REJECTED: { label: 'Bị từ chối', color: colors.danger, background: colors.dangerSoft },
  CANCELLED: { label: 'Đã hủy', color: colors.textSecondary, background: colors.surfaceMuted },
  EXPIRED: { label: 'Hết hạn', color: colors.textSecondary, background: colors.surfaceMuted },
};
const zone = { timeZone: 'Asia/Ho_Chi_Minh' };
const time = (value: string) =>
  new Date(value).toLocaleTimeString('vi-VN', {
    ...zone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
const day = (value: string) =>
  new Date(value).toLocaleDateString('vi-VN', {
    ...zone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

function JourneyRow({
  at,
  startDay,
  title,
  address,
  detail,
  color,
  last = false,
}: {
  at: string;
  startDay: string;
  title: string;
  address: string;
  detail?: string;
  color: string;
  last?: boolean;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.timeColumn}>
        <Text style={styles.time}>{time(at)}</Text>
        {day(at) !== startDay && <Text style={styles.small}>{day(at)}</Text>}
      </View>
      <View style={styles.track}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        {!last && <View style={styles.line} />}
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
  vehiclePhotoUrl,
}: {
  booking: BookingApi;
  stops: TripDetailStop[];
  driverAvatarUrl?: string | null;
  vehiclePhotoUrl?: string | null;
}) {
  const finalized = booking.fareStatus === 'FINALIZED';
  const state =
    booking.alightedAt && booking.status === 'CONFIRMED'
      ? { ...status.CONFIRMED, label: 'Đã trả khách' }
      : status[booking.status];
  const rests = bookingRests(stops, booking.plannedPickupTime, booking.plannedDropoffTime);
  const pickupDay = day(booking.plannedPickupTime);
  const name = booking.driverDisplayName || 'Tài xế RouteShare';
  const rawAmount = finalized ? booking.totalAmount : booking.estimatedTotalAmount;
  const amount = rawAmount == null ? null : Number(rawAmount);
  const deadline = booking.expiresAt;
  return (
    <>
      <View style={styles.card}>
        <View style={[styles.badge, { backgroundColor: state.background }]}>
          <View style={[styles.statusDot, { backgroundColor: state.color }]} />
          <Text style={[styles.badgeText, { color: state.color }]}>{state.label}</Text>
        </View>
        <Text style={styles.statusCopy}>
          {booking.alightedAt && booking.status === 'CONFIRMED'
            ? booking.supportsDropoffSettlement
              ? 'Đã đến điểm trả.'
              : 'Chi phí sẽ được chốt khi kết thúc chuyến.'
            : booking.status === 'PENDING'
              ? 'Yêu cầu chưa giữ chỗ.'
              : bookingStatusCopy(booking)}
        </Text>
        {booking.status === 'PENDING' && deadline && (
          <View style={styles.deadline}>
            <Text style={styles.deadlineTitle}>
              Tài xế cần duyệt trước {time(deadline)}
              {day(deadline) !== pickupDay ? ` · ${day(deadline)}` : ''}
            </Text>
            <Text style={styles.deadlineCopy}>Yêu cầu tự hết hạn nếu chưa được duyệt.</Text>
          </View>
        )}
        <Text selectable style={styles.code}>
          Mã đặt chỗ · {booking.bookingCode}
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>Hành trình của bạn</Text>
          <View style={styles.seats}>
            <Text style={styles.seatsText}>{booking.seatsBooked} chỗ</Text>
          </View>
        </View>
        <Text style={styles.journeyDate}>{pickupDay}</Text>
        <JourneyRow
          at={booking.plannedPickupTime}
          startDay={pickupDay}
          title="Giờ hẹn đón"
          address={booking.pickupLabel}
          color={colors.primary}
        />
        {appointmentChangeLabel(booking.plannedPickupTime, booking.originalAcceptedPickupTime) && (
          <Text style={styles.note}>
            {appointmentChangeLabel(booking.plannedPickupTime, booking.originalAcceptedPickupTime)}
          </Text>
        )}
        {rests.map((stop) => (
          <JourneyRow
            key={stop.id}
            at={stop.plannedArrivalTime}
            startDay={pickupDay}
            title="Điểm nghỉ"
            address={stop.stopName || stop.stopAddress}
            detail={`Đến ${time(stop.plannedArrivalTime)} · Rời ${time(stop.plannedDepartureTime)}${day(stop.plannedDepartureTime) !== day(stop.plannedArrivalTime) ? ` · ${day(stop.plannedDepartureTime)}` : ''}`}
            color={semanticColors['warning-strong']}
          />
        ))}
        <JourneyRow
          at={booking.plannedDropoffTime}
          startDay={pickupDay}
          title="Dự kiến trả bạn"
          address={booking.dropoffLabel}
          color={colors.danger}
          last
        />
        <Text style={styles.note}>Thời gian dự kiến đã tính các điểm nghỉ trong lịch trình.</Text>
      </View>

      <BookingDriverCard
        name={name}
        vehicleLabel={booking.vehicleLabel}
        vehiclePlate={booking.vehiclePlate}
        avatarUrl={driverAvatarUrl}
        vehiclePhotoUrl={vehiclePhotoUrl}
      />

      {!(finalized && booking.supportsDropoffSettlement) && (
        <View style={[styles.card, styles.fareCard]}>
          <Text style={styles.fareLabel}>
            {finalized ? 'Chi phí đã chốt' : 'Tổng chi phí dự kiến'} · {booking.seatsBooked} chỗ
          </Text>
          <Text style={styles.fare}>
            {amount != null && Number.isFinite(amount)
              ? formatVnd(Math.round(amount))
              : 'Chưa có ước tính'}
          </Text>
          <Text style={styles.note}>
            {finalized
              ? 'Đây là chi phí hành trình, chưa xác nhận thanh toán.'
              : 'Số tiền thực tế được chốt sau chuyến đi.'}
          </Text>
        </View>
      )}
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
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 15, fontWeight: '700' },
  statusCopy: { fontSize: 15, lineHeight: 22, color: colors.text, marginTop: 12 },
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
  journeyDate: { fontSize: 12, color: colors.textSecondary, marginTop: 5, marginBottom: 22 },
  row: { flexDirection: 'row', alignItems: 'stretch' },
  timeColumn: { width: 52, paddingTop: 1 },
  time: { color: colors.text, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  track: { width: 22, alignItems: 'center' },
  dot: { width: 9, height: 9, borderRadius: 5, marginTop: 6 },
  line: { flex: 1, width: 1, backgroundColor: colors.border, marginTop: 5, marginBottom: -1 },
  milestone: { flex: 1, paddingLeft: 5, paddingBottom: 24 },
  lastMilestone: { paddingBottom: 0 },
  milestoneTitle: { fontSize: 13, lineHeight: 20, fontWeight: '700' },
  address: { fontSize: 14, lineHeight: 21, color: colors.text, marginTop: 4 },
  detail: { fontSize: 12, lineHeight: 19, color: colors.textSecondary, marginTop: 6 },
  note: { fontSize: 12, lineHeight: 18, color: colors.textSecondary, marginTop: 14 },
  small: { fontSize: 11, lineHeight: 17, color: colors.textSecondary },
  fareCard: { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder },
  fareLabel: { color: colors.primaryDark, fontSize: 13, fontWeight: '600' },
  fare: { color: colors.primaryDark, fontSize: 28, fontWeight: '700', marginTop: 7 },
});
