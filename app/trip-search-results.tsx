import React, { useCallback, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { CalendarClock } from '@/components/ui/solid-icons';
import { RouteMap } from '@/components/map/route-map';
import { MapSheetLayout } from '@/components/map/map-sheet-layout';
import type { MapPadding } from '@/lib/map-viewport';
import { SearchSummaryBar } from '@/components/results/search-summary-bar';
import { ResultsFilterPills } from '@/components/results/results-filter-pills';
import { TripResultCard } from '@/components/results/trip-result-card';
import { useTripResults } from '@/hooks/use-trip-results';
import { useTripSearchStore } from '@/stores/use-search-store';
import { TripResult } from '@/types/trip-result';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/primitives';

/** Height of the summary bar overlay below the status bar. */
const OVERLAY_HEIGHT = 80;

function keyExtractor(trip: TripResult) {
  return trip.id;
}

/** Isolated from list/filter state so MapLibre is not re-rendered on every results update. */
const SearchResultsRouteMap = React.memo(function SearchResultsRouteMap({
  fitPadding,
  height,
}: {
  height: number;
  fitPadding: MapPadding;
}) {
  const origin = useTripSearchStore((state) => state.origin);
  const destination = useTripSearchStore((state) => state.destination);

  return (
    <RouteMap
      height={height}
      origin={origin ?? undefined}
      destination={destination ?? undefined}
      showDetailTags={false}
      showMapControls={false}
      allowFullscreen={false}
      fitPadding={fitPadding}
      mapVariant="preview"
    />
  );
});

export default function TripSearchResultsScreen() {
  const insets = useSafeAreaInsets();
  const r = useTripResults();

  const sheetRef = useRef<BottomSheet>(null);
  const renderItem = useCallback(
    ({ item }: { item: TripResult }) => (
      <TripResultCard trip={item} requestedAt={r.requestedAt} onOpen={r.openTrip} />
    ),
    [r.openTrip, r.requestedAt],
  );

  return (
    <MapSheetLayout
      animateOnMount
      sheetRef={sheetRef}
      topInset={insets.top + OVERLAY_HEIGHT + 24}
      renderMap={(frame) => (
        <SearchResultsRouteMap fitPadding={frame.padding} height={frame.height} />
      )}
      overlay={
        <SafeAreaView edges={['top']} style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <SearchSummaryBar
            routeLabel={r.routeLabel}
            whenLabel={r.whenLabel}
            onBack={r.editSearch}
            onEdit={r.editSearch}
          />
        </SafeAreaView>
      }
    >
      <ResultsFilterPills value={r.filter} onChange={r.setFilter} />
      <View className="flex-row justify-between items-center px-5 pb-2">
        <Text className="text-xs text-muted">
          {r.hasTripNearRequestedTime ? 'Tìm thấy ' : ''}
          <Text className="font-bold text-ink">{r.results.length} chuyến</Text>
          {r.hasTripNearRequestedTime ? ' gần giờ bạn chọn' : ' gần nhất'}
        </Text>
        <Pressable
          onPress={() => sheetRef.current?.snapToIndex(2)}
          hitSlop={8}
          accessibilityRole="button"
        >
          <Text className="text-xs font-bold text-primary">Xem tất cả ▲</Text>
        </Pressable>
      </View>
      {/* Nothing near the requested time — say it instead of silently showing other days */}
      {!r.hasTripNearRequestedTime && (
        <View className="mx-5 mb-2 bg-warning-soft border border-neutral-200 rounded-xl px-3 py-2.5 flex-row items-start">
          <Icon icon={CalendarClock} size="sm" tone="warning" style={styles.walletIcon} />
          <Text className="flex-1 ml-2 text-xs text-warning-strong">
            Không có chuyến lúc <Text className="font-bold">{r.requestedLabel}</Text>. Đây là các
            chuyến gần nhất.
          </Text>
        </View>
      )}

      <BottomSheetFlatList
        data={r.results}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={[styles.listContent, { paddingBottom: 24 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(r.loading) && r.results.length > 0}
            onRefresh={r.refetch}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          r.loading ? (
            <View className="py-12 items-center justify-center">
              <ActivityIndicator size="large" color={colors.primary} />
              <Text className="text-xs text-muted mt-3">Đang tìm các chuyến đi phù hợp...</Text>
            </View>
          ) : r.error ? (
            <View className="py-8 px-4 items-center justify-center">
              <Text className="text-base font-bold text-ink text-center">Không thể tìm chuyến</Text>
              <Text className="text-xs text-muted text-center mt-1.5 leading-relaxed px-4 mb-4">
                {r.error.message.includes('Network')
                  ? 'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.'
                  : 'Không thể tải danh sách chuyến. Vui lòng thử lại.'}
              </Text>
              <Button onPress={() => r.refetch()} accessibilityLabel="Thử tìm lại">
                Thử lại
              </Button>
            </View>
          ) : (
            <EmptyState
              art="calendar"
              title={
                r.vehicleFilterLabel
                  ? `Chưa có chuyến ${r.vehicleFilterLabel.toLowerCase()} phù hợp`
                  : 'Chưa có chuyến đi phù hợp'
              }
              body={
                r.vehicleFilterLabel
                  ? `Hiện chưa có tài xế ${r.vehicleFilterLabel.toLowerCase()} nào đăng chuyến quanh khung giờ này. Bạn có thể chọn loại xe "Tất cả" hoặc đổi thời gian, điểm đón/trả.`
                  : 'Hiện chưa có tài xế nào đăng chuyến quanh khung giờ này. Bạn có thể mở rộng thời gian hoặc thử đổi điểm đón/trả.'
              }
              action={
                <Button onPress={r.editSearch} accessibilityLabel="Đổi tìm kiếm">
                  {r.vehicleFilterLabel
                    ? 'Đổi loại xe hoặc thời gian'
                    : 'Đổi thời gian hoặc điểm đón'}
                </Button>
              }
            />
          )
        }
      />
    </MapSheetLayout>
  );
}

const styles = StyleSheet.create({
  handle: { backgroundColor: colors.borderStrong, width: 48 },
  sheetBackground: { borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  walletIcon: { marginTop: 1 },
  listContent: { paddingHorizontal: 20, paddingTop: 4 },
});
