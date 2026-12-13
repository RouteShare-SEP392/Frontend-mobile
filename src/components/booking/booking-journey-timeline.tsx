import { walkingLabel } from '@/lib/walking';
import React, { useState } from 'react';
import { Alert, Linking, Pressable, Text, View, type ViewStyle } from 'react-native';
import { CarFront, ChevronDown, ChevronRight, Info } from 'lucide-react-native';
import { MOTORBIKE_SILHOUETTE } from '@/components/map/motorbike-marker-shape';
import { Icon } from '@/components/ui/icon';
import { RouteMarker } from '@/components/common/route-marker';
import { haversineDistanceMeters } from '@/lib/geo';
import { bookingRests } from '@/lib/booking-rests';
import { formatVietnamDisplayDate } from '@/lib/trip-calendar';
import { colors, mapColors } from '@/theme/colors';
import Svg, { Path, Circle } from 'react-native-svg';
import type { BookingPreviewApi } from '@/types/booking-api';
import type { TripDetailStop } from '@/types/trip-detail';
const vietnamTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function journeyTime(iso: string) {
  const time = Date.parse(iso);
  return Number.isFinite(time) ? vietnamTime.format(time) : '—';
}

function accessDistance(fromLat: number, fromLng: number, toLat: number, toLng: number) {
  if (![fromLat, fromLng, toLat, toLng].every(Number.isFinite)) return null;
  const distance = haversineDistanceMeters(
    { latitude: fromLat, longitude: fromLng, label: '' },
    { latitude: toLat, longitude: toLng, label: '' },
  );
  return distance >= 5 ? `${Math.round(distance).toLocaleString('vi-VN')} m` : null;
}

const km = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });

const RAIL_WIDTH = 28;
const CONTENT_OFFSET = 38;
const NODE_CENTER = 16;
const RIDE_WIDTH = 8;

function JourneyRail({ walk = false, style }: { walk?: boolean; style: ViewStyle }) {
  const [height, setHeight] = useState(0);
  const count = Math.floor(height / 8);
  return (
    <View
      pointerEvents="none"
      onLayout={walk ? (event) => setHeight(event.nativeEvent.layout.height) : undefined}
      style={{
        position: 'absolute',
        width: RIDE_WIDTH,
        left: (RAIL_WIDTH - RIDE_WIDTH) / 2,
        ...style,
        ...(walk ? {} : { backgroundColor: mapColors.route }),
      }}
    >
      {walk && count > 0 && (
        <Svg width={RIDE_WIDTH} height={height}>
          {Array.from({ length: count }, (_, index) => (
            <Circle
              key={index}
              cx={RIDE_WIDTH / 2}
              cy={((index + 0.5) * height) / count}
              r={1.75}
              fill={colors.textMuted}
            />
          ))}
        </Svg>
      )}
    </View>
  );
}

function WalkingIcon() {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24">
      <Circle cx={13} cy={4} r={2} fill={colors.textSecondary} />
      <Path
        d="M9 21l2-6m5 6-2-5-3-3 1-5m-6 5 3-3 3-2 3 4 3 1"
        fill="none"
        stroke={colors.textSecondary}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function Endpoint({
  label,
  origin,
  connects,
}: {
  label?: string | null;
  origin: boolean;
  connects: boolean;
}) {
  return (
    <View
      style={{
        position: 'relative',
        minHeight: 34,
        paddingLeft: CONTENT_OFFSET,
        paddingVertical: 6,
      }}
    >
      {connects && (
        <JourneyRail
          walk
          style={origin ? { top: NODE_CENTER, bottom: 0 } : { top: 0, height: NODE_CENTER }}
        />
      )}
      <View
        style={{
          position: 'absolute',
          left: 9,
          top: NODE_CENTER - 5,
          width: 10,
          height: 10,
          borderRadius: 5,
          backgroundColor: colors.textMuted,
        }}
      />
      <Text className="text-sm text-ink">{label}</Text>
    </View>
  );
}

function AccessDirections({
  from,
  to,
  label,
  distance,
}: {
  from: [number, number];
  to: [number, number];
  label: string;
  distance: string;
}) {
  if (![...from, ...to].every(Number.isFinite)) return null;
  return (
    <View style={{ position: 'relative', paddingLeft: CONTENT_OFFSET, paddingVertical: 3 }}>
      <JourneyRail walk style={{ top: 0, bottom: 0 }} />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: RAIL_WIDTH,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          className="bg-surface items-center justify-center"
          style={{ width: RAIL_WIDTH, height: 26 }}
        >
          <WalkingIcon />
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${distance}, mở Google Maps`}
        className="min-h-11 flex-row items-center gap-2 rounded-xl bg-surface-muted px-3 py-2"
        onPress={() => {
          const origin = encodeURIComponent(from.join(','));
          const destination = encodeURIComponent(to.join(','));
          void Linking.openURL(
            `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=walking`,
          ).catch(() => Alert.alert('Không mở được Google Maps.'));
        }}
      >
        <Text className="min-w-0 flex-1 text-sm text-muted">
          <Text className="font-semibold text-ink">{distance}</Text>
        </Text>
        <Icon icon={ChevronRight} size="sm" tone="primary" />
      </Pressable>
    </View>
  );
}

function MeetingPoint({
  pickup,
  connectsWalk,
  name,
  at,
  date,
  latitude,
  longitude,
}: {
  pickup: boolean;
  connectsWalk: boolean;
  name?: string | null;
  at: string;
  date: string;
  latitude: number;
  longitude: number;
}) {
  const label = pickup ? 'Lên xe' : 'Xuống xe';
  const canOpen = Number.isFinite(latitude) && Number.isFinite(longitude);
  const content = (
    <>
      {connectsWalk && (
        <JourneyRail
          walk
          style={pickup ? { top: 0, height: NODE_CENTER } : { top: NODE_CENTER, bottom: 0 }}
        />
      )}
      <JourneyRail
        style={pickup ? { top: NODE_CENTER, bottom: 0 } : { top: 0, height: NODE_CENTER }}
      />
      <View
        style={{
          position: 'absolute',
          left: 1,
          top: NODE_CENTER - 13,
          width: 26,
          height: 26,
          borderRadius: 13,
          borderWidth: 1,
          backgroundColor: colors.white,
          borderColor: pickup ? colors.primary : colors.danger,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <RouteMarker kind={pickup ? 'pickup' : 'destination'} compact />
      </View>
      <View className="flex-1">
        <Text className="text-base font-bold text-ink">
          {label} · {journeyTime(at)}
        </Text>
        {!!name && <Text className="text-sm font-semibold text-ink">{name}</Text>}
        {!!date && <Text className="text-xs text-muted">{date}</Text>}
      </View>
      {canOpen && !name && (
        <Text className="text-xs font-semibold text-primary pt-1">Xem ghim</Text>
      )}
    </>
  );
  const row = 'relative flex-row items-start gap-3 min-h-11 py-1.5';
  const rowStyle = { paddingLeft: CONTENT_OFFSET };
  return canOpen ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={pickup ? 'Xem ghim đón' : 'Xem ghim trả'}
      accessibilityHint={[name, journeyTime(at), date].filter(Boolean).join(', ')}
      className={row}
      style={rowStyle}
      onPress={() => {
        const query = encodeURIComponent(`${latitude},${longitude}`);
        void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() =>
          Alert.alert('Không mở được Google Maps.'),
        );
      }}
    >
      {content}
    </Pressable>
  ) : (
    <View className={row} style={rowStyle}>
      {content}
    </View>
  );
}

function compactPlace(label?: string | null) {
  return label?.trim().replace(/,\s*(?:thành phố |tp\.?\s*)?hồ chí minh\s*$/iu, '') || label;
}

export function BookingJourneyTimeline({
  preview,
  stops,
  vehicleType,
}: {
  preview: BookingPreviewApi;
  stops: TripDetailStop[];
  vehicleType?: string | null;
}) {
  const rests = bookingRests(stops, preview.plannedPickupTime, preview.plannedDropoffTime, preview);
  const [showRests, setShowRests] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const duration = Math.round(
    (Date.parse(preview.plannedDropoffTime) - Date.parse(preview.plannedPickupTime)) / 60000,
  );
  const pickupDate = formatVietnamDisplayDate(preview.plannedPickupTime);
  const dropoffDate = formatVietnamDisplayDate(preview.plannedDropoffTime);
  const pickupAccess = accessDistance(
    preview.requestedPickupLatitude,
    preview.requestedPickupLongitude,
    preview.pickupLatitude,
    preview.pickupLongitude,
  );
  const dropoffAccess = accessDistance(
    preview.requestedDropoffLatitude,
    preview.requestedDropoffLongitude,
    preview.dropoffLatitude,
    preview.dropoffLongitude,
  );
  const meters = preview.segmentDistanceMeters;
  return (
    <View className="bg-surface rounded-3xl p-4 mb-4 border border-border">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 font-bold text-lg text-ink">Lịch trình của bạn</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chú thích lịch trình"
          accessibilityState={{ expanded: showInfo }}
          onPress={() => setShowInfo(!showInfo)}
          className="h-11 w-11 shrink-0 items-center justify-center"
        >
          <Icon icon={Info} size="md" tone="primary" />
        </Pressable>
      </View>
      {showInfo && (
        <Text className="mb-2 rounded-lg bg-surface-muted p-3 text-sm text-muted">
          Giờ đón trên là giờ hẹn khi bạn xác nhận đặt chỗ. Giờ xe tới thực tế được cập nhật riêng
          khi chuyến bắt đầu.
          {duration > 0
            ? ` Dự kiến ${duration} phút${rests.length ? ', gồm thời gian nghỉ' : ''}.`
            : ''}
        </Text>
      )}
      <Endpoint label={compactPlace(preview.pickupLabel)} origin connects={!!pickupAccess} />
      {pickupAccess && (
        <AccessDirections
          from={[preview.requestedPickupLatitude, preview.requestedPickupLongitude]}
          to={[preview.pickupLatitude, preview.pickupLongitude]}
          distance={walkingLabel(preview.pickupWalk, pickupAccess)}
          label="Chỉ đường tới điểm đón"
        />
      )}
      <MeetingPoint
        pickup
        connectsWalk={!!pickupAccess}
        name={compactPlace(preview.pickupMeetingLabel)}
        at={preview.plannedPickupTime}
        date={pickupDate}
        latitude={preview.pickupLatitude}
        longitude={preview.pickupLongitude}
      />
      <View style={{ position: 'relative', paddingLeft: CONTENT_OFFSET, paddingBottom: 5 }}>
        <JourneyRail style={{ top: -1, bottom: -1 }} />
        <View className="flex-row items-center gap-2 py-1">
          {vehicleType === 'MOTORBIKE' ? (
            <Svg testID="booking-journey-motorbike" width={16} height={16} viewBox="0 0 24 38">
              <Path d={MOTORBIKE_SILHOUETTE} fill={colors.primary} />
            </Svg>
          ) : (
            <Icon icon={CarFront} size="sm" tone="primary" />
          )}
          <Text className="flex-1 text-sm font-semibold text-primary">
            Đi cùng tài xế
            {typeof meters === 'number' && Number.isFinite(meters) && meters > 0
              ? ` · ${meters < 50 ? '< 0,1' : km.format(meters / 1000)} km`
              : ''}
          </Text>
        </View>
        {rests.length > 1 && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showRests }}
            onPress={() => setShowRests((shown) => !shown)}
            className="min-h-11 flex-row items-center gap-2"
          >
            <Icon icon={showRests ? ChevronDown : ChevronRight} size="sm" tone="muted" />
            <Text className="flex-1 text-sm text-muted">{rests.length} điểm nghỉ</Text>
          </Pressable>
        )}
        {(rests.length === 1 || showRests) &&
          rests.map((stop) => {
            const name = stop.stopName?.trim();
            const address = stop.stopAddress?.trim().split(',')[0];
            const arrives = journeyTime(stop.plannedArrivalTime);
            const leaves = journeyTime(stop.plannedDepartureTime);
            return (
              <View key={stop.id} className="relative justify-center py-1">
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: (RAIL_WIDTH - 8) / 2 - CONTENT_OFFSET,
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    borderColor: colors.white,
                    borderWidth: 1,
                    backgroundColor: colors.warning,
                  }}
                />
                <Text className="text-sm text-muted">
                  {arrives === leaves ? arrives : `${arrives}–${leaves}`} · {name || address}
                </Text>
              </View>
            );
          })}
      </View>
      <MeetingPoint
        pickup={false}
        connectsWalk={!!dropoffAccess}
        name={compactPlace(preview.dropoffMeetingLabel)}
        at={preview.plannedDropoffTime}
        date={dropoffDate !== pickupDate ? dropoffDate : ''}
        latitude={preview.dropoffLatitude}
        longitude={preview.dropoffLongitude}
      />
      {dropoffAccess && (
        <AccessDirections
          from={[preview.dropoffLatitude, preview.dropoffLongitude]}
          to={[preview.requestedDropoffLatitude, preview.requestedDropoffLongitude]}
          distance={walkingLabel(preview.dropoffWalk, dropoffAccess)}
          label="Chỉ đường từ điểm trả đến đích"
        />
      )}
      <Endpoint
        label={compactPlace(preview.dropoffLabel)}
        origin={false}
        connects={!!dropoffAccess}
      />
    </View>
  );
}
