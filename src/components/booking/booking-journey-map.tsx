import React, { useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import type { GoongMapMarker } from '@/components/map/goong-map.types';
import type { BookingPreviewApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
import { storedTripMap } from '@/lib/stored-trip-itinerary';
import { decodePolyline } from '@/utils/decode-polyline';
import { colors } from '@/theme/colors';
import { Maximize2, Minimize2, X } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { bookingRests } from '@/lib/booking-rests';
import { haversineDistanceMeters } from '@/lib/geo';

export function BookingJourneyMap({
  trip,
  preview,
}: {
  trip: TripDetail;
  preview: BookingPreviewApi;
}) {
  const [overview, setOverview] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const saved = useMemo(() => storedTripMap(trip), [trip]);
  const segment = useMemo(() => {
    try {
      const points = decodePolyline(preview.segmentPolyline ?? '');
      return points.some(
        (point) =>
          !Number.isFinite(point.latitude) ||
          !Number.isFinite(point.longitude) ||
          Math.abs(point.latitude) > 90 ||
          Math.abs(point.longitude) > 180,
      )
        ? []
        : points;
    } catch {
      return [];
    }
  }, [preview.segmentPolyline]);
  const markers = useMemo(() => {
    const rests = bookingRests(
      trip.stops,
      preview.plannedPickupTime,
      preview.plannedDropoffTime,
      preview,
    );
    const mergedRests = new Set(
      bookingRests(trip.stops, preview.plannedPickupTime, preview.plannedDropoffTime)
        .filter((stop) => !rests.some((rest) => rest.id === stop.id))
        .map((stop) => stop.id),
    );
    const displayed = [...trip.stops]
      .sort((a, b) => a.sequenceOrder - b.sequenceOrder)
      .filter((s) => s.stopType === 'INTERMEDIATE_STOP' && !mergedRests.has(s.id));
    const points: GoongMapMarker[] = [
      {
        id: 'pickup',
        latitude: preview.pickupLatitude,
        longitude: preview.pickupLongitude,
        color: colors.primary,
        role: 'origin',
        variant: 'pin',
        compact: true,
        title: 'Đón bạn',
        detail: 'Điểm đón trên tuyến · ' + formatVietnamTimestamp(preview.plannedPickupTime),
      },
      ...displayed.map((s) => {
        const restIndex = rests.findIndex((rest) => rest.id === s.id);
        return {
          id: s.id,
          latitude: Number(s.latitude),
          longitude: Number(s.longitude),
          color: restIndex >= 0 ? colors.warning : colors.textSecondary,
          role: 'waypoint' as const,
          variant: 'rest-dot' as const,
          compact: true,
          title: 'Nghỉ: ' + (s.stopName || s.stopAddress),
          detail:
            'Đến ' +
            formatVietnamTimestamp(s.plannedArrivalTime) +
            ' · Rời ' +
            formatVietnamTimestamp(s.plannedDepartureTime),
        };
      }),
      {
        id: 'dropoff',
        latitude: preview.dropoffLatitude,
        longitude: preview.dropoffLongitude,
        color: colors.danger,
        role: 'destination',
        variant: 'pin',
        compact: true,
        title: 'Trả bạn',
        detail: 'Điểm trả trên tuyến · ' + formatVietnamTimestamp(preview.plannedDropoffTime),
      },
    ];
    const requestedPoints = [
      {
        id: 'requested-pickup',
        title: 'Điểm đón bạn đã chọn',
        label: preview.pickupLabel,
        latitude: preview.requestedPickupLatitude,
        longitude: preview.requestedPickupLongitude,
      },
      {
        id: 'requested-dropoff',
        title: 'Điểm trả bạn đã chọn',
        label: preview.dropoffLabel,
        latitude: preview.requestedDropoffLatitude,
        longitude: preview.requestedDropoffLongitude,
      },
    ];
    const matchedEndpoints = [points[0], points[points.length - 1]];
    for (const [index, requested] of requestedPoints.entries()) {
      const matched = matchedEndpoints[index];
      // Avoid overlapping markers for minor coordinate differences near the road.
      if (haversineDistanceMeters(requested, { ...matched, label: '' }) >= 30) {
        points.push({
          id: requested.id,
          latitude: requested.latitude,
          longitude: requested.longitude,
          title: requested.title,
          detail: requested.label,
          color: colors.textSecondary,
          variant: 'pin',
          role: 'waypoint',
          compact: true,
        });
      } else {
        matched.detail = `${requested.label}\n${matched.detail}`;
      }
    }
    return points;
  }, [trip.stops, preview]);
  const bounds = useMemo(
    () =>
      overview
        ? [...saved.route.polyline, ...markers]
        : [
            ...segment,
            ...markers.filter(
              (m) => m.id === 'pickup' || m.id === 'dropoff' || m.id?.startsWith('requested-'),
            ),
          ],
    [overview, saved.route.polyline, markers, segment],
  );
  const selected = markers.find((marker) => marker.id === selectedId);
  const hasSeparatePickup = markers.some((marker) => marker.id === 'requested-pickup');
  return (
    <View className="bg-surface rounded-3xl overflow-hidden mb-4 border border-border">
      <View className="px-4 flex-row items-center justify-between">
        <Text className="font-bold text-ink">Lộ trình dự kiến</Text>
        <Pressable
          onPress={() => setOverview((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={overview ? 'Tập trung chặng của bạn' : 'Xem toàn bộ lộ trình'}
          className="min-w-11 min-h-11 items-center justify-center"
        >
          <Icon icon={overview ? Minimize2 : Maximize2} size="md" tone="primary" />
        </Pressable>
      </View>
      <GoongInteractiveMap
        height={280}
        center={{ latitude: preview.pickupLatitude, longitude: preview.pickupLongitude }}
        polyline={segment}
        contextPolyline={saved.route.polyline}
        fitPoints={bounds}
        markers={markers}
        onMarkerPress={(marker) => setSelectedId(marker.id ?? null)}
        controlsTopInset={0}
        fitPadding={{ top: 40, bottom: 40, left: 50, right: 50 }}
      />
      {markers.some((marker) => marker.id?.startsWith('requested-')) && (
        <Text className="px-4 py-3 text-sm text-muted">
          {hasSeparatePickup
            ? 'Tài xế đón bạn tại ghim xanh trên tuyến. Ghim xám là địa chỉ bạn chọn; bạn cần đến ghim xanh để lên xe.'
            : 'Ghim xám là địa chỉ trả bạn chọn. Tài xế trả bạn tại ghim đỏ trên tuyến.'}
        </Text>
      )}
      {selected && (
        <View className="px-4 py-3 flex-row items-start">
          <View className="flex-1">
            <Text className="font-bold text-ink">{selected.title}</Text>
            <Text className="text-sm text-muted mt-1">{selected.detail}</Text>
          </View>
          <Pressable
            onPress={() => setSelectedId(null)}
            accessibilityRole="button"
            accessibilityLabel="Đóng thông tin điểm"
            className="min-w-11 min-h-11 items-center justify-center"
          >
            <Icon icon={X} size="md" tone="muted" />
          </Pressable>
        </View>
      )}
      {segment.length < 2 && (
        <Text className="text-xs text-muted px-4 py-3">
          Chưa có đường vẽ cho chặng này. Điểm đón/trả và lịch dự kiến vẫn hiển thị bên dưới.
        </Text>
      )}
      {saved.route.polyline.length < 2 && (
        <Text className="text-xs text-muted px-4 py-3">
          Chưa có đường vẽ toàn tuyến tài xế. Các điểm đón, trả và nghỉ vẫn hiển thị trên bản đồ.
        </Text>
      )}
    </View>
  );
}
