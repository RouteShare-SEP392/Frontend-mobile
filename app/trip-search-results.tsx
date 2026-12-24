import { MeetingStopPicker } from '@/components/booking/meeting-stop-picker';
import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { CalendarClock } from '@/components/ui/solid-icons';
import { RouteMap } from '@/components/map/route-map';
import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import type { GoongMapMarker } from '@/components/map/goong-map.types';
import { MapSheetLayout } from '@/components/map/map-sheet-layout';
import type { MapPadding } from '@/lib/map-viewport';
import { SearchSummaryBar } from '@/components/results/search-summary-bar';
import { ResultsFilterPills } from '@/components/results/results-filter-pills';
import { usePickupClock } from '@/hooks/use-pickup-clock';
import { TripOptionGroup } from '@/components/results/trip-option-row';
import { TripResultCard } from '@/components/results/trip-result-card';
import { useTripResults } from '@/hooks/use-trip-results';
import { useTripSearchStore } from '@/stores/use-search-store';
import { TripResult } from '@/types/trip-result';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/primitives';
import { ErrorState, LoadingState } from '@/components/ui/states';

/** Height of the summary bar overlay below the status bar. */
const OVERLAY_HEIGHT = 96;

function keyExtractor(trip: TripResult) {
  return trip.id;
}

/** Isolated from list/filter state so MapLibre is not re-rendered on every results update. */
const SearchResultsRouteMap = React.memo(function SearchResultsRouteMap({
  fitPadding,
  height,
  onUserZoom,
  routeErrorTopInset,
  pickupMarkers,
}: {
  height: number;
  fitPadding: MapPadding;
  onUserZoom: () => void;
  routeErrorTopInset: number;
  pickupMarkers?: GoongMapMarker[];
}) {
  const origin = useTripSearchStore((state) => state.origin);
  const destination = useTripSearchStore((state) => state.destination);

  if (pickupMarkers?.length) {
    return (
      <GoongInteractiveMap
        height={height}
        center={pickupMarkers[0]}
        markers={pickupMarkers}
        fitPoints={pickupMarkers}
        fitPadding={fitPadding}
        showMapControls={false}
        onUserZoom={onUserZoom}
        mapStyleDetail="full"
        mapVariant="preview"
      />
    );
  }

  return (
    <RouteMap
      key={`${origin?.latitude},${origin?.longitude}:${destination?.latitude},${destination?.longitude}`}
      height={height}
      origin={origin ?? undefined}
      destination={destination ?? undefined}
      showDetailTags={false}
      showMapControls={false}
      allowFullscreen={false}
      fitPadding={fitPadding}
      onUserZoom={onUserZoom}
      routeErrorTopInset={routeErrorTopInset}
      androidFrameRateLimit={60}
      mapStyleDetail="full"
      mapVariant="preview"
    />
  );
});

export default function TripSearchResultsScreen() {
  const insets = useSafeAreaInsets();
  const r = useTripResults();
  const { height, fontScale } = useWindowDimensions();
  const ratios = React.useMemo(
    () => [
      0.14,
      0.5,
      Math.max(0.55, Math.min(0.9, 1 - (insets.top + 32 + 80 * fontScale) / height)),
    ],
    [height, fontScale, insets.top],
  );
  const now = usePickupClock();
  const hasResults = r.results.length > 0;

  const sheetRef = useRef<BottomSheet>(null);
  const [sheetIndex, setSheetIndex] = useState(1);
  const [pickupTripId, setPickupTripId] = useState<string>();
  const pickupTrip = r.results.find((trip) => trip.id === pickupTripId);
  const pickupMarkers = React.useMemo<GoongMapMarker[] | undefined>(() => {
    if (!pickupTrip?.match) return undefined;
    const markers: GoongMapMarker[] = [
      {
        id: 'matched-pickup',
        latitude: pickupTrip.match.pickupLatitude,
        longitude: pickupTrip.match.pickupLongitude,
        title: 'Đón tại: ' + pickupTrip.nearestPickup.label,
        color: colors.primary,
        role: 'origin',
        variant: 'pin',
        compact: true,
      },
    ];
    if (r.origin && pickupTrip.nearestPickup.distanceKm >= 0.005) {
      markers.push({
        id: 'requested-pickup',
        latitude: r.origin.latitude,
        longitude: r.origin.longitude,
        title: 'Bạn chọn: ' + r.origin.label,
        color: colors.textSecondary,
        role: 'waypoint',
        variant: 'requested-dot',
        compact: true,
      });
    }
    return markers;
  }, [pickupTrip, r.origin]);
  if (!r.loading && !pickupTrip && pickupTripId) setPickupTripId(undefined);
  const collapsePending = useRef(false);
  const handleSheetChange = useCallback((index: number) => {
    collapsePending.current = false;
    setSheetIndex(index);
  }, []);
  const collapseForZoom = useCallback(() => {
    if (sheetIndex === 0 || collapsePending.current || !sheetRef.current) return;
    collapsePending.current = true;
    sheetRef.current.snapToIndex(0);
  }, [sheetIndex]);
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const single = r.results.length === 1;
  const renderItem = useCallback(
    ({ item }: { item: TripResult }) => (
      <View>
        {item.options ? (
          <TripOptionGroup
            trip={item}
            expanded={opened[item.id] ?? single}
            toggle={() => setOpened((old) => ({ ...old, [item.id]: !(old[item.id] ?? single) }))}
            now={now}
            onOpen={r.openTrip}
          />
        ) : (
          <TripResultCard now={now} trip={item} requestedAt={r.requestedAt} onOpen={r.openTrip} />
        )}
        {(item.options ? item.hasMoreStopChoices : item.hasStopChoices) && item.match && (
          <>
            <Pressable
              accessibilityRole="button"
              disabled={r.stops.picker?.busy}
              className="min-h-11 items-center justify-center mb-2 rounded-xl bg-emerald-50 px-3 py-2"
              onPress={() => item.match && r.stops.request(item.id, item.match)}
            >
              <Text className="font-semibold text-primary">
                {r.stops.picker?.tripId === item.id && r.stops.picker.busy
                  ? 'Đang tải điểm hẹn…'
                  : 'Xem tất cả điểm hợp lệ'}
              </Text>
            </Pressable>
            {r.stops.picker?.tripId === item.id &&
              !r.stops.picker.preview &&
              !!r.stops.picker.error && (
                <Text accessibilityRole="alert" className="mb-2 text-danger">
                  {r.stops.picker.error}
                </Text>
              )}
          </>
        )}
        {!item.options && item.match && (
          <Button
            variant="outline"
            className="mb-3"
            onPress={() => {
              setPickupTripId(pickupTripId === item.id ? undefined : item.id);
            }}
          >
            {pickupTripId === item.id ? 'Về bản đồ tìm kiếm' : 'Xem điểm đón trên bản đồ'}
          </Button>
        )}
      </View>
    ),
    [single, opened, r.stops, pickupTripId, r.openTrip, r.requestedAt, now],
  );

  return (
    <>
      {r.stops.picker?.preview && (
        <MeetingStopPicker
          initiallyExpanded
          preview={r.stops.picker.preview}
          busy={r.stops.picker.busy}
          error={r.stops.picker.error}
          onClose={r.stops.close}
          onApply={async (option) => {
            const id = r.stops.picker?.tripId;
            const preview = await r.stops.apply(option);
            if (id && preview) r.openTrip(id, preview);
          }}
        />
      )}
      <MapSheetLayout
        ratios={ratios}
        animateOnMount
        fitToInitialIndex
        sheetRef={sheetRef}
        onIndexChange={handleSheetChange}
        topInset={insets.top + OVERLAY_HEIGHT + 24}
        renderMap={(frame) => (
          <SearchResultsRouteMap
            fitPadding={frame.padding}
            height={frame.height}
            onUserZoom={collapseForZoom}
            routeErrorTopInset={insets.top + OVERLAY_HEIGHT}
            pickupMarkers={pickupMarkers}
          />
        )}
        overlay={
          <SafeAreaView edges={['top']} style={StyleSheet.absoluteFill} pointerEvents="box-none">
            <SearchSummaryBar
              routeLabel={r.routeLabel}
              originLabel={r.origin?.label}
              destinationLabel={r.destination?.label}
              whenLabel={r.whenLabel}
              onBack={r.editSearch}
              onEdit={r.editSearch}
            />
          </SafeAreaView>
        }
      >
        {r.expanded && (
          <Pressable
            className="min-h-11 px-5 justify-center"
            accessibilityRole="button"
            onPress={r.resetSearch}
          >
            <Text className="text-sm font-semibold text-primary">
              5 km · ±6 giờ · Trở về phạm vi mặc định
            </Text>
          </Pressable>
        )}
        {r.stale && hasResults && (
          <Pressable className="min-h-11 px-5 justify-center" onPress={() => void r.refetch()}>
            <Text className="text-sm text-danger">
              {r.loading ? 'Đang cập nhật kết quả…' : 'Kết quả có thể đã cũ · Thử lại'}
            </Text>
          </Pressable>
        )}
        {hasResults && <ResultsFilterPills value={r.filter} onChange={r.setFilter} />}
        <View className="flex-row items-center px-5 pb-2">
          {hasResults && (
            <Text className="flex-1 text-xs text-muted">
              Tìm thấy <Text className="font-bold text-ink">{r.results.length} chuyến</Text>
              {' gần giờ bạn chọn'}
            </Text>
          )}
          <Pressable
            onPress={() => sheetRef.current?.snapToIndex(sheetIndex === 2 ? 1 : 2)}
            hitSlop={8}
            accessibilityRole="button"
            className="ml-auto"
          >
            <Text className="text-xs font-bold text-primary">
              {sheetIndex === 2 ? 'Thu gọn ▼' : 'Mở rộng ▲'}
            </Text>
          </Pressable>
        </View>
        <BottomSheetFlatList
          ListFooterComponent={
            r.results.some((t) => t.options) ? (
              <Text className="text-xs text-muted pb-3">
                Thời gian tự di chuyển ước tính theo tuyến đường bộ.
              </Text>
            ) : null
          }
          data={r.results}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={[styles.listContent, { paddingBottom: 24 + insets.bottom }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={Boolean(r.loading) && r.results.length > 0}
              onRefresh={async () => {
                await r.refetch().catch(() => undefined);
              }}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            r.loading ? (
              <LoadingState message="Đang tìm các chuyến đi phù hợp..." />
            ) : r.error ? (
              <ErrorState
                title="Không thể tìm chuyến"
                message={
                  r.error.message.includes('Network')
                    ? 'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.'
                    : 'Không thể tải danh sách chuyến. Vui lòng thử lại.'
                }
                onRetry={() => void r.refetch().catch(() => undefined)}
              />
            ) : (
              <EmptyState
                art="car-empty"
                artSurface={false}
                artSize={80}
                compact
                title={
                  r.vehicleFilterLabel
                    ? `Không có chuyến ${r.vehicleFilterLabel.toLowerCase()} phù hợp`
                    : 'Không có chuyến phù hợp'
                }
                detail={
                  <View className="my-2 max-w-full flex-row items-center gap-1.5 rounded-xl bg-primary-soft px-3 py-2">
                    <Icon icon={CalendarClock} size="sm" tone="primary" />
                    <Text className="shrink text-center text-sm font-bold text-primary">
                      {r.requestedLabel}
                    </Text>
                  </View>
                }
                body={
                  r.expanded
                    ? 'Đã tìm trong phạm vi mở rộng. Hãy thử ngày khác hoặc đổi loại xe.'
                    : r.vehicleFilterLabel
                      ? 'Thử chọn loại xe “Tất cả” hoặc đổi giờ đón.'
                      : 'Thử đổi giờ hoặc điểm đón để tìm thêm chuyến.'
                }
                action={
                  <View className="gap-2">
                    {!r.expanded && (
                      <Button onPress={r.expandSearch}>Tìm trong 5 km · ±6 giờ</Button>
                    )}
                    <Button variant="outline" onPress={r.editSearch}>
                      Đổi tìm kiếm
                    </Button>
                  </View>
                }
              />
            )
          }
        />
      </MapSheetLayout>
    </>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 20, paddingTop: 4 },
});
