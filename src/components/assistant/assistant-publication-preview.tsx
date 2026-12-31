import { meetingModeLabel } from '@/lib/booking-point-policy';
import { gql } from '@apollo/client';
import { skipToken, useQuery } from '@apollo/client/react';
import { useMemo, useRef, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteMap } from '@/components/map/route-map';
import { PickerContent } from '@/components/map/map-picker-modal.shared';
import type { MapLocation } from '@/constants/map-locations';
import { colors } from '@/theme/colors';
import { MapSheetLayout } from '@/components/map/map-sheet-layout';
import { PublishItineraryCard } from '@/components/publish/publish-itinerary-summary';
import { Button } from '@/components/ui/button';
import { apolloClient } from '@/graphql/apollo-client';
import type { PublicationPreview } from '@/hooks/use-ai-assistant';
import { usePublishBaseline } from '@/hooks/use-publish-baseline';
import { decodePolyline } from '@/utils/decode-polyline';
import { useRouter } from 'expo-router';
import { formatVndRate } from '@/lib/cost-estimate';

const CONFIRM = gql`
  mutation ConfirmAssistantPublication($id: ID!) {
    confirmAssistantPublication(id: $id)
  }
`;
const PREVIEW_VEHICLES = gql`
  query AssistantPreviewVehicles {
    myVehicles {
      id
      make
      model
      plateNumber
      photoUrl
      vehicleType
    }
  }
`;

export function AssistantPublicationPreview({
  preview,
  onEdit,
  onPublished,
  onAddStop,
  busyAddingStop,
  latestReply,
}: {
  preview: PublicationPreview;
  onEdit: () => void;
  onPublished: (id: string) => void;
  onAddStop: (location: MapLocation) => Promise<boolean>;
  busyAddingStop: boolean;
  latestReply?: string;
}) {
  const router = useRouter();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const walletBlocked =
    /^(Số dư ví khả dụng|Bạn chưa mở ví tài xế|Ví còn phí nền tảng|Vui lòng mở ví)/.test(error);
  const [pickingStop, setPickingStop] = useState(false);
  const { baseline, busy: baselineBusy, error: baselineError, prepare } = usePublishBaseline();
  const [attemptedStop, setAttemptedStop] = useState(false);
  const restContext =
    baseline && !baselineError
      ? {
          baselineRouteId: baseline.baselineRouteId,
          points: baseline.route.points,
          allowedAreaGeoJson: baseline.allowedAreaGeoJson,
          maxWaypointDistanceMeters: baseline.maxWaypointDistanceMeters,
          markers: [],
        }
      : undefined;
  const { data } = useQuery<{
    myVehicles: {
      id: string;
      make?: string;
      model: string;
      plateNumber: string;
      photoUrl?: string;
      vehicleType: string;
    }[];
  }>(PREVIEW_VEHICLES, preview.vehicleId ? { fetchPolicy: 'no-cache' } : skipToken);
  const vehicle = data?.myVehicles.find(({ id }) => id === preview.vehicleId);
  const route = useMemo(
    () => ({
      ...preview.route,
      polyline: decodePolyline(preview.route.polyline),
    }),
    [preview.route],
  );
  const confirm = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const { data } = await apolloClient.mutate<{ confirmAssistantPublication: string }>({
        mutation: CONFIRM,
        variables: { id: preview.id },
      });
      if (!data?.confirmAssistantPublication) throw new Error();
      onPublished(data.confirmAssistantPublication);
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message
          ? cause.message
          : 'Chưa xác nhận được chuyến. Vui lòng thử lại.',
      );
    } finally {
      setBusy(false);
      lock.current = false;
    }
  };
  return (
    <Modal
      animationType="slide"
      onRequestClose={() => {
        if (pickingStop) setPickingStop(false);
        else if (!lock.current && !busyAddingStop) onEdit();
      }}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        {pickingStop ? (
          <PickerContent
            title="Chọn điểm dừng"
            restRoute={route.polyline}
            routeContext={restContext}
            routeBusy={baselineBusy || !restContext}
            routeError={baselineError ?? undefined}
            onClose={() => setPickingStop(false)}
            onConfirm={(location) => {
              setPickingStop(false);
              setAttemptedStop(true);
              void onAddStop(location);
            }}
          />
        ) : (
          <SafeAreaView className="flex-1 bg-surface">
            <View className="flex-row items-center gap-2 border-b border-border px-2 py-2">
              <Pressable
                className="h-11 w-11 items-center justify-center rounded-xl active:bg-surface-muted disabled:opacity-40"
                accessibilityRole="button"
                accessibilityLabel="Quay lại chỉnh sửa"
                disabled={busy || busyAddingStop}
                onPress={onEdit}
              >
                <ChevronLeft size={24} color={colors.text} />
              </Pressable>
              <Text
                accessibilityRole="header"
                className="flex-1 text-center text-xl font-bold text-foreground"
              >
                Xem trước chuyến đi
              </Text>
              <View className="w-11" />
            </View>
            <MapSheetLayout
              fitToInitialIndex
              renderMap={(frame) => (
                <RouteMap
                  itineraryMarkers
                  height={frame.height}
                  controlsTopInset={8}
                  origin={{ ...preview.originPoint, label: preview.origin }}
                  destination={{ ...preview.destinationPoint, label: preview.destination }}
                  waypointMarkers={preview.waypoints?.map((point, index) => ({
                    ...point,
                    id: String(index),
                    label: String(index + 1),
                    role: 'waypoint' as const,
                    variant: 'rest-dot' as const,
                    hideRestConnector: true,
                    title: point.label,
                    color: colors.warning,
                  }))}
                  route={route}
                  fitPadding={frame.padding}
                  allowFullscreen={false}
                  mapVariant="preview"
                />
              )}
            >
              <BottomSheetScrollView
                contentContainerStyle={{ padding: 16, paddingBottom: 24, gap: 12 }}
              >
                <PublishItineraryCard
                  points={[
                    { label: preview.origin },
                    ...(preview.waypoints ?? []),
                    { label: preview.destination },
                  ]}
                  stops={preview.stops.map((stop) => ({
                    arrivalIso: stop.plannedArrivalTime,
                    departureIso: stop.plannedDepartureTime,
                  }))}
                  vehicle={
                    vehicle
                      ? [vehicle.make, vehicle.model].filter(Boolean).join(' ')
                      : preview.vehicle
                  }
                  plate={vehicle?.plateNumber}
                  photoUrl={vehicle?.photoUrl}
                  vehicleType={vehicle?.vehicleType}
                  seats={preview.seats}
                  luggage={preview.luggage}
                  distanceKm={preview.route.distanceMeters / 1000}
                />
                <View className="gap-2 rounded-2xl border border-border bg-surface px-4 py-3">
                  <View className="flex-row flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <Text className="shrink font-semibold text-foreground">
                      {formatVndRate(preview.costPerKm)}/km
                    </Text>
                    <Text className="shrink text-sm text-muted">
                      {preview.instantBooking ? 'Duyệt đặt chỗ tự động' : 'Duyệt đặt chỗ thủ công'}
                    </Text>
                  </View>
                  {preview.bookingPointPolicy && (
                    <Text className="font-semibold text-primary">
                      Đón trả · {meetingModeLabel(preview.bookingPointPolicy)}
                    </Text>
                  )}
                  {preview.notes && (
                    <View className="border-t border-border pt-2">
                      <Text className="text-sm leading-5 text-muted">{preview.notes}</Text>
                    </View>
                  )}
                </View>
                {error && (
                  <View className="gap-2 rounded-xl bg-danger-soft p-3">
                    <Text accessibilityRole="alert" className="text-danger">
                      {error}
                    </Text>
                    {walletBlocked && (
                      <Button variant="secondary" onPress={() => router.push('/wallet-detail')}>
                        Mở Ví
                      </Button>
                    )}
                  </View>
                )}
                {attemptedStop && !busyAddingStop && latestReply && (
                  <Text accessibilityLiveRegion="polite" className="text-muted">
                    {latestReply}
                  </Text>
                )}
                <Button
                  variant="secondary"
                  disabled={busy || (preview.waypoints?.length ?? 0) >= 5}
                  loading={busyAddingStop}
                  onPress={() => {
                    setPickingStop(true);
                    void prepare(
                      {
                        latitude: preview.originPoint.latitude,
                        longitude: preview.originPoint.longitude,
                      },
                      {
                        latitude: preview.destinationPoint.latitude,
                        longitude: preview.destinationPoint.longitude,
                      },
                    );
                  }}
                >
                  Thêm điểm dừng
                </Button>
                <Button loading={busy} disabled={busyAddingStop} onPress={() => void confirm()}>
                  {busy ? 'Đang xác nhận và lưu chuyến…' : 'Xác nhận đăng chuyến'}
                </Button>
              </BottomSheetScrollView>
            </MapSheetLayout>
          </SafeAreaView>
        )}
      </GestureHandlerRootView>
    </Modal>
  );
}
