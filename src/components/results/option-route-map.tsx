import { useQuery } from '@apollo/client/react';
import React, { useMemo, useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { OPTION_ROUTE_QUERY } from '@/graphql/queries/trip.queries';
import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import { useJourneyGeometry } from '@/components/booking/booking-journey-map';
import type { TripResult } from '@/types/trip-result';
import type { TripDetail } from '@/types/trip-detail';
import type { MapPadding } from '@/lib/map-viewport';
import Svg, { Line } from 'react-native-svg';
import { colors, mapColors } from '@/theme/colors';
function LegendLine({
  label,
  color,
  dashed = false,
}: {
  label: string;
  color: string;
  dashed?: boolean;
}) {
  return (
    <View className="flex-row items-center gap-1 shrink-0">
      <Svg width={20} height={10} accessible={false}>
        <Line
          x1={1}
          x2={19}
          y1={5}
          y2={5}
          stroke={color}
          strokeWidth={3}
          strokeDasharray={dashed ? '4 3' : undefined}
        />
      </Svg>
      <Text className="text-xs text-ink" style={{ paddingRight: 3 }}>
        {label}
      </Text>
    </View>
  );
}
type Place = { latitude: number; longitude: number; label: string };
type Route = Pick<
  TripDetail,
  'id' | 'revision' | 'routePolyline' | 'totalDistanceKm' | 'totalDurationMinutes'
>;
export function OptionRouteMap({
  option,
  origin,
  destination,
  height,
  fitPadding,
  onUserZoom,
}: {
  option: TripResult;
  origin: Place;
  destination: Place;
  height: number;
  fitPadding: MapPadding;
  onUserZoom: () => void;
}) {
  const { data, loading } = useQuery<{ tripDetail: Route }>(OPTION_ROUTE_QUERY, {
    variables: { id: option.id },
    fetchPolicy: 'cache-first',
  });
  const detail = data?.tripDetail;
  const valid =
    detail?.id === option.id &&
    (option.routeRevision == null || detail.revision === option.routeRevision);
  const trip = useMemo(
    () => ({
      stops: option.routeStops ?? [],
      routePolyline: valid ? detail?.routePolyline : null,
      totalDistanceKm: detail?.totalDistanceKm ?? 0,
      totalDurationMinutes: detail?.totalDurationMinutes ?? 0,
    }),
    [option.routeStops, detail, valid],
  );
  const preview = useMemo(
    () => ({
      ...option.match!,
      pickupLabel: origin.label,
      dropoffLabel: destination.label,
      pickupMeetingLabel: option.nearestPickup.label,
      dropoffMeetingLabel: option.meetingDropoff,
      requestedPickupLatitude: origin.latitude,
      requestedPickupLongitude: origin.longitude,
      requestedDropoffLatitude: destination.latitude,
      requestedDropoffLongitude: destination.longitude,
    }),
    [option, origin, destination],
  );
  const { saved, segment, markers, accessLines, fitPoints } = useJourneyGeometry(
    trip,
    preview,
    true,
  );
  const [selection, setSelection] = useState<{ id?: string; source: TripResult }>();
  const showLegend = height - (fitPadding.bottom ?? 0) - (fitPadding.top ?? 0) > 105;
  const point =
    selection?.source === option ? markers.find((m) => m.id === selection.id) : undefined;
  return (
    <View style={{ height }}>
      <GoongInteractiveMap
        height={height}
        center={{ latitude: preview.pickupLatitude, longitude: preview.pickupLongitude }}
        markers={markers}
        fitPoints={fitPoints}
        fitPadding={{ ...fitPadding, bottom: (fitPadding.bottom ?? 0) + (showLegend ? 44 : 0) }}
        polyline={segment}
        contextPolyline={saved.route.polyline}
        accessLines={accessLines}
        onMarkerPress={(m) => setSelection({ id: m.id, source: option })}
        onUserZoom={onUserZoom}
        showMapControls={false}
        mapStyleDetail="full"
        mapVariant="preview"
      />
      {showLegend && (
        <View
          style={{
            position: 'absolute',
            bottom: (fitPadding.bottom ?? 0) + 10,
            alignSelf: 'center',
            width: '94%',
          }}
          className="bg-surface rounded-xl px-3 py-2"
        >
          {point ? (
            <Pressable
              accessibilityRole="button"
              accessibilityHint="Đóng thông tin điểm"
              onPress={() => setSelection(undefined)}
            >
              <Text className="font-semibold text-ink">{point.title} ×</Text>
              <Text className="text-xs text-muted">{point.detail}</Text>
            </Pressable>
          ) : (
            <View className="flex-row items-center justify-center flex-wrap gap-3">
              {segment.length >= 2 ? (
                <LegendLine label="Đi xe" color={mapColors.route} />
              ) : (
                <Text className="text-xs text-muted">Chưa có đường vẽ chặng đi</Text>
              )}
              {!!accessLines.length && (
                <LegendLine label="Tự di chuyển" color={colors.textSecondary} dashed />
              )}
              {saved.route.polyline.length >= 2 ? (
                <LegendLine label="Toàn tuyến" color={mapColors.routeContext} />
              ) : (
                !loading && <Text className="text-xs text-muted">Chưa có toàn tuyến</Text>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}
