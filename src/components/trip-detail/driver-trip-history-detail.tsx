import React from 'react';
import { Text, View } from 'react-native';
import { DriverTripOperations } from '@/components/booking/driver-trip-operations';
import { ConfirmedPassengerItem } from '@/components/booking/driver-booking-items';
import { useQuery } from '@apollo/client/react';
import { BOOKING_QUERY } from '@/graphql/queries/booking.queries';
import type { BookingApi } from '@/types/booking-api';
import { RouteEndpoints } from '@/components/common/route-endpoints';
import { EndedReasonNote } from '@/components/trips/ended-reason-note';
import { publishedTripStatusParts } from '@/lib/booking-status-copy';
import { RouteMap } from '@/components/map/route-map';
import { Badge, ListRow, RecurringBadge } from '@/components/ui/primitives';
import { useRouter } from 'expo-router';
import { Headset } from 'lucide-react-native';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import type { PublishedTripDetail } from '@/hooks/use-published-trip-detail';
import { TRIP_STATUS_LABELS } from '@/hooks/use-published-trip-detail';
import { storedTripMap } from '@/lib/stored-trip-itinerary';
import { formatVietnamDisplayTimestamp, formatVietnamTimeHm } from '@/lib/trip-calendar';

export function DriverTripHistoryDetail({
  trip,
  onReview,
  focusedBookingId,
}: {
  trip: PublishedTripDetail;
  onReview: () => void;
  focusedBookingId?: string;
}) {
  const router = useRouter();
  const focused = useQuery<{ booking: BookingApi }>(BOOKING_QUERY, {
    variables: { id: focusedBookingId },
    skip: !focusedBookingId,
    fetchPolicy: 'network-only',
  });
  const booking = focused.data?.booking;
  const { origin, destination, route, waypointMarkers } = storedTripMap(trip);
  const vehicleName = [trip.vehicle?.make, trip.vehicle?.model].filter(Boolean).join(' ');
  const endedReason = publishedTripStatusParts(trip);
  const cancelled = trip.status === 'CANCELLED';
  const completed = trip.status === 'COMPLETED';
  const actualDuration =
    Date.parse(trip.actualCompletedAt ?? '') - Date.parse(trip.actualStartedAt ?? '');
  const duration = actualDuration > 0 ? actualDuration / 60000 : trip.totalDurationMinutes;
  const metrics = [
    Number.isFinite(trip.totalDistanceKm) && trip.totalDistanceKm > 0
      ? new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(trip.totalDistanceKm) +
        ' km'
      : '',
    Number.isFinite(duration) && duration > 0
      ? Math.max(1, Math.round(duration)) + (actualDuration > 0 ? ' phút' : ' phút dự kiến')
      : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const originTime = formatVietnamTimeHm(trip.actualStartedAt ?? trip.departureTime);
  const destinationTime = formatVietnamTimeHm(trip.actualCompletedAt ?? trip.estimatedArrivalTime);

  return (
    <Screen
      background="surface"
      scroll
      contentClassName="p-4 pb-9"
      header={
        <ScreenHeader
          centered
          title={formatVietnamDisplayTimestamp(trip.actualStartedAt ?? trip.departureTime)}
        />
      }
    >
      {focusedBookingId ? (
        <View className="mb-4 rounded-2xl border border-border bg-surface-muted p-4">
          <Text className="mb-2 font-semibold text-ink">Lượt đặt liên quan</Text>
          {booking?.tripId === trip.id ? (
            <ConfirmedPassengerItem
              key={booking.id}
              booking={booking}
              historical
              historyLayout
              initiallyExpanded
            />
          ) : (
            <Text className="text-muted">
              {focused.loading ? 'Đang tải lượt đặt…' : 'Chưa tải được lượt đặt liên quan.'}
            </Text>
          )}
        </View>
      ) : null}
      <View className="mb-4 flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1">
          <Text className="text-xs text-muted">Mã chuyến</Text>
          <Text selectable className="mt-1 text-base font-bold text-ink">
            RS-{trip.id.slice(0, 6).toUpperCase()}
          </Text>
        </View>
        <View className="flex-row flex-wrap items-center justify-end gap-2">
          {trip.recurringTemplateId ? <RecurringBadge /> : null}
          <Badge
            label={TRIP_STATUS_LABELS[trip.status]}
            tone={cancelled ? 'danger' : completed ? 'success' : 'neutral'}
            variant="outline"
          />
        </View>
      </View>

      {endedReason ? (
        <View className="mb-3">
          <EndedReasonNote summary={endedReason.summary} detail={endedReason.detail} />
        </View>
      ) : null}

      <View className="mb-4 overflow-hidden rounded-2xl border border-border bg-surface">
        {origin && destination && route.polyline.length >= 2 ? (
          <RouteMap
            height={200}
            origin={origin}
            destination={destination}
            route={route}
            waypointMarkers={waypointMarkers}
            originRoleLabel="Xuất phát"
            endpointPins
            interactive={false}
            locationEnabled={false}
            showMapControls={false}
            allowFullscreen={false}
          />
        ) : (
          <Text className="px-4 pt-4 text-sm text-muted">Chưa có bản đồ tuyến đã lưu.</Text>
        )}
        <View className="p-4">
          <View className="mb-3 flex-row items-start justify-between gap-2">
            <Text className="shrink text-sm font-semibold text-ink">
              {vehicleName || 'Hành trình'}
            </Text>
            {metrics ? (
              <Text className="shrink text-right text-sm text-muted">{metrics}</Text>
            ) : null}
          </View>
          <RouteEndpoints
            timeline
            origin={origin?.label || 'Chưa có điểm xuất phát'}
            destination={destination?.label || 'Chưa có điểm đến'}
            originHint={
              originTime
                ? (trip.actualStartedAt ? 'Đã xuất phát: ' : 'Dự kiến: ') + originTime
                : null
            }
            destinationHint={
              destinationTime
                ? (trip.actualCompletedAt ? 'Kết thúc: ' : 'Dự kiến: ') + destinationTime
                : null
            }
            stops={waypointMarkers.map(({ label, id }) => {
              const stop = trip.stops.find((item) => item.id === id);
              return {
                label: stop?.stopName || stop?.stopAddress || 'Điểm dừng ' + label,
                hint: formatVietnamTimeHm(stop?.plannedArrivalTime),
              };
            })}
            maxStops={waypointMarkers.length}
            numberOfLines={0}
          />
        </View>
      </View>

      {trip.actualStartedAt ? (
        <ListRow
          title="Báo cáo sự cố an toàn"
          icon={Headset}
          onPress={() => router.push({ pathname: '/support-cases', params: { tripId: trip.id } })}
        />
      ) : null}
      <DriverTripOperations
        tripId={trip.id}
        accepting={false}
        completed
        historyLayout
        onReview={completed ? onReview : undefined}
      />
    </Screen>
  );
}
