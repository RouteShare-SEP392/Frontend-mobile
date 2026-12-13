import { pickupWithoutSharedCity, withoutRepeatedCity } from '@/lib/booking-address-display';
import { appointmentChangeLabel } from '@/lib/appointment-change';
import Svg, { Path } from 'react-native-svg';
import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetailStop, TripDetail } from '@/types/trip-detail';
import { bookingStatusCopy } from '@/lib/booking-status-copy';
import { bookingRests } from '@/lib/booking-rests';
import { tripDateWeekdayLabel, formatVietnamDisplayDate } from '@/lib/trip-calendar';
import { colors, semanticColors } from '@/theme/colors';
import { BookingDriverCard } from './booking-driver-card';
import { BookingChatLink } from '@/features/booking-chat/booking-chat-link';
import { RouteMarker } from '@/components/common/route-marker';
import { Badge, type BadgeTone } from '@/components/ui/primitives';
import { HistoryRouteMap } from './history-route-map';

import { BookingFareDetails } from './booking-fare-details';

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
        <Text selectable style={styles.address}>
          {address}
        </Text>
        {detail && <Text style={styles.detail}>{detail}</Text>}
      </View>
    </View>
  );
}

export function BookingDetailSummary({
  booking,
  trip,
  stops,
  driverAvatarUrl,
  driverStats,
  vehiclePhotoUrl,
  vehicleType,
}: {
  booking: BookingApi;
  trip?: TripDetail;
  stops: TripDetailStop[];
  driverAvatarUrl?: string | null;
  driverStats?: React.ComponentProps<typeof BookingDriverCard>['driverStats'];
  vehiclePhotoUrl?: string | null;
  vehicleType?: string | null;
}) {
  const state =
    booking.alightedAt && booking.status === 'CONFIRMED'
      ? { ...status.CONFIRMED, label: 'Đã xuống xe' }
      : status[booking.status];
  const [showMap, setShowMap] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [showRests, setShowRests] = useState(false);
  const rests = bookingRests(stops, booking.plannedPickupTime, booking.plannedDropoffTime, booking);
  const pickupDay = day(booking.plannedPickupTime);
  const name = booking.driverDisplayName || 'Tài xế RouteShare';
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
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Badge label={state.label} tone={state.tone} variant="outline" />
          {booking.bookingCode && (
            <Text selectable className="text-xs text-muted">
              Mã đặt chỗ · {booking.bookingCode}
            </Text>
          )}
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

      <BookingFareDetails booking={booking} />

      <View style={styles.card}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>Hành trình của bạn</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showMap ? 'Thu gọn bản đồ' : 'Xem bản đồ chặng đi'}
            accessibilityState={{ expanded: showMap }}
            className="h-11 w-11 shrink-0 items-center justify-center active:opacity-60"
            onPress={() => setShowMap((shown) => !shown)}
          >
            <Svg width={26} height={26} viewBox="0 0 24 24">
              <Path
                d="M12.1 10.1 8 8.3l-4.4 1.4L1 21l6.8-2.5 4.2 3.1 4.2-3.1L23 21l-2.8-11.3-2.2-.8M8 8.3l-.2 10.2M12.1 10.1l-.1 11.5M15.5 14.8l.7 3.7"
                fill="none"
                stroke={colors.primary}
                strokeWidth={1.35}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M16 2a4 4 0 0 0-4 4c0 3 4 6.3 4 6.3S20 9 20 6a4 4 0 0 0-4-4Zm0 2.3a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4Z"
                fill={colors.primary}
                fillRule="evenodd"
              />
            </Svg>
          </Pressable>
        </View>
        <View style={[styles.headingRow, styles.journeyMeta]}>
          <Text style={styles.journeyDate}>{tripDateWeekdayLabel(booking.plannedPickupTime)}</Text>
          <View style={styles.seats}>
            <Text style={styles.seatsText}>{booking.seatsBooked} chỗ</Text>
          </View>
        </View>
        {showMap && (
          <>
            <HistoryRouteMap booking={booking} trip={trip} interactive />
            {booking.pickupLatitude != null && booking.pickupLongitude != null && (
              <Pressable
                accessibilityRole="button"
                className="min-h-11 justify-center"
                onPress={() => {
                  setMapError(false);
                  const destination = encodeURIComponent(
                    `${booking.pickupLatitude},${booking.pickupLongitude}`,
                  );
                  void Linking.openURL(
                    `https://www.google.com/maps/dir/?api=1&destination=${destination}`,
                  ).catch(() => setMapError(true));
                }}
              >
                <Text className="font-semibold text-primary">Mở điểm đón trong Google Maps</Text>
              </Pressable>
            )}
            {mapError && <Text className="text-danger">Không mở được Google Maps.</Text>}
          </>
        )}
        <JourneyRow
          at={booking.plannedPickupTime}
          startDay={pickupDay}
          title="Giờ hẹn đón"
          address={pickupWithoutSharedCity(
            booking.pickupMeetingLabel || 'Điểm đón trên tuyến',
            booking.dropoffMeetingLabel,
          )}
          color={colors.primary}
          markerKind="origin"
        />
        {appointmentChangeLabel(booking.plannedPickupTime, booking.originalAcceptedPickupTime) && (
          <Text style={styles.note}>
            {appointmentChangeLabel(booking.plannedPickupTime, booking.originalAcceptedPickupTime)}
          </Text>
        )}
        {(showRests ? rests : rests.slice(0, 2)).map((stop, idx) => (
          <JourneyRow
            key={stop.id}
            at={stop.plannedArrivalTime}
            startDay={pickupDay}
            title="Điểm nghỉ"
            address={stop.stopName || stop.stopAddress}
            detail={
              Date.parse(stop.plannedArrivalTime) === Date.parse(stop.plannedDepartureTime)
                ? undefined
                : `Rời ${time(stop.plannedDepartureTime)}${day(stop.plannedDepartureTime) !== day(stop.plannedArrivalTime) ? ` · ${day(stop.plannedDepartureTime)}` : ''}`
            }
            color={semanticColors['warning-strong']}
            markerKind="rest"
            restIndex={idx + 1}
          />
        ))}
        {rests.length > 2 && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showRests }}
            className="min-h-11 justify-center"
            onPress={() => setShowRests((shown) => !shown)}
          >
            <Text className="font-semibold text-primary">
              {showRests ? 'Thu gọn điểm nghỉ' : `Xem thêm ${rests.length - 2} điểm nghỉ`}
            </Text>
          </Pressable>
        )}
        <JourneyRow
          at={booking.plannedDropoffTime}
          startDay={pickupDay}
          title="Dự kiến trả bạn"
          address={withoutRepeatedCity(booking.dropoffMeetingLabel || 'Điểm trả trên tuyến')}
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
  journeyMeta: { flexWrap: 'wrap', marginBottom: 12 },
  journeyDate: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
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
