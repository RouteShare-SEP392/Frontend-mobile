import React, { useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import Svg, { Line } from 'react-native-svg';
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
  const { saved, segment, markers, accessLines, fitPoints } = useJourneyGeometry(
    trip,
    preview,
    overview,
  );
  const selected = markers.find((marker) => marker.id === selectedId);
  return (
    <View className="bg-surface rounded-3xl overflow-hidden mb-4 border border-border">
      <View className="px-4 flex-row items-center justify-between">
        <Text className="font-bold text-ink">Chặng đi của bạn</Text>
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
        accessLines={accessLines}
        fitPoints={fitPoints}
        markers={markers}
        onMarkerPress={(marker) => setSelectedId(marker.id ?? null)}
        controlsTopInset={0}
        fitPadding={{ top: 40, bottom: 40, left: 50, right: 50 }}
      />
      {(segment.length > 1 || accessLines.length > 0) && (
        <View className="gap-1.5 px-4 py-2.5">
          {segment.length > 1 && (
            <View className="flex-row items-start gap-2">
              <Svg width={26} height={16} style={{ flexShrink: 0 }} accessible={false}>
                <Line
                  x1={1}
                  y1={8}
                  x2={25}
                  y2={8}
                  stroke={colors.primary}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              </Svg>
              <Text className="min-w-0 flex-1 text-xs leading-5 text-muted">
                Chặng bạn đi cùng tài xế từ điểm đón đến điểm trả
              </Text>
            </View>
          )}
          {accessLines.length > 0 && (
            <View className="flex-row items-start gap-2">
              <Svg width={26} height={16} style={{ flexShrink: 0 }} accessible={false}>
                <Line
                  x1={1}
                  y1={8}
                  x2={25}
                  y2={8}
                  stroke={colors.textSecondary}
                  strokeWidth={3}
                  strokeDasharray={[4, 3]}
                />
              </Svg>
              <Text className="min-w-0 flex-1 text-xs leading-5 text-muted">
                Đoạn đường bạn phải tự di chuyển
              </Text>
            </View>
          )}
        </View>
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
          Chưa có đường vẽ toàn tuyến tài xế. Các điểm đón, trả và điểm dừng vẫn hiển thị trên bản
          đồ.
        </Text>
      )}
    </View>
  );
}

export function useJourneyGeometry(
  trip: Pick<TripDetail, 'stops' | 'routePolyline' | 'totalDistanceKm' | 'totalDurationMinutes'>,
  preview: Pick<
    BookingPreviewApi,
    | 'segmentPolyline'
    | 'plannedPickupTime'
    | 'plannedDropoffTime'
    | 'pickupLatitude'
    | 'pickupLongitude'
    | 'pickupMeetingLabel'
    | 'dropoffLatitude'
    | 'dropoffLongitude'
    | 'dropoffMeetingLabel'
    | 'pickupLabel'
    | 'requestedPickupLatitude'
    | 'requestedPickupLongitude'
    | 'dropoffLabel'
    | 'requestedDropoffLatitude'
    | 'requestedDropoffLongitude'
    | 'pickupWalk'
    | 'dropoffWalk'
  >,
  overview: boolean,
) {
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
        detail: [preview.pickupMeetingLabel, formatVietnamTimestamp(preview.plannedPickupTime)]
          .filter(Boolean)
          .join(' · '),
      },
      ...displayed.map((s, i) => {
        const restIndex = rests.findIndex((rest) => rest.id === s.id);
        return {
          id: s.id,
          latitude: Number(s.latitude),
          longitude: Number(s.longitude),
          color: restIndex >= 0 ? colors.warning : colors.textSecondary,
          role: 'waypoint' as const,
          variant: 'rest-dot' as const,
          label: String(i + 1),
          compact: true,
          customStopDetails: true,
          title: 'Điểm dừng: ' + (s.stopName || s.stopAddress),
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
        detail: [preview.dropoffMeetingLabel, formatVietnamTimestamp(preview.plannedDropoffTime)]
          .filter(Boolean)
          .join(' · '),
      },
    ];
    const requestedPoints = [
      {
        id: 'requested-pickup',
        title: 'Nơi bạn muốn đi từ',
        label: preview.pickupLabel,
        latitude: preview.requestedPickupLatitude,
        longitude: preview.requestedPickupLongitude,
      },
      {
        id: 'requested-dropoff',
        title: 'Nơi bạn muốn đến',
        label: preview.dropoffLabel,
        latitude: preview.requestedDropoffLatitude,
        longitude: preview.requestedDropoffLongitude,
      },
    ];
    const matchedEndpoints = [points[0], points[points.length - 1]];
    for (const [index, requested] of requestedPoints.entries()) {
      const matched = matchedEndpoints[index];
      // Avoid overlapping markers for minor coordinate differences near the road.
      if (haversineDistanceMeters(requested, { ...matched, label: '' }) >= 5) {
        points.push({
          id: requested.id,
          latitude: requested.latitude,
          longitude: requested.longitude,
          title: requested.title,
          detail: requested.label,
          color: colors.textSecondary,
          variant: 'requested-dot',
          role: 'waypoint',
          compact: true,
        });
      } else {
        matched.detail = `${matched.detail}\nGần địa chỉ bạn chọn: ${requested.label}`;
      }
    }
    return points;
  }, [trip.stops, preview]);
  const accessLines = useMemo(
    () =>
      [preview.pickupWalk, preview.dropoffWalk].flatMap((walk) => {
        if (!walk?.polyline) return [];
        let line;
        try {
          line = decodePolyline(walk.polyline);
        } catch {
          return [];
        }
        return line.every((p) => Math.abs(p.latitude) <= 90 && Math.abs(p.longitude) <= 180) &&
          line.length >= 2
          ? [line]
          : [];
      }),
    [preview.pickupWalk, preview.dropoffWalk],
  );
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
  const fitPoints = useMemo(() => [...bounds, ...accessLines.flat()], [bounds, accessLines]);
  return { saved, segment, markers, accessLines, fitPoints };
}
