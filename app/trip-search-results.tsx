import React, { useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { CalendarClock, Wallet } from 'lucide-react-native';
import { RouteMap } from '@/components/map/route-map';
import { SearchSummaryBar } from '@/components/results/search-summary-bar';
import { ResultsFilterPills } from '@/components/results/results-filter-pills';
import { TripResultCard } from '@/components/results/trip-result-card';
import { useTripResults } from '@/hooks/use-trip-results';
import { useTripSearchStore } from '@/stores/use-search-store';
import { formatFareRange } from '@/lib/cost-estimate';
import { TripResult } from '@/mocks/search-trips-mock';
import { colors } from '@/theme/colors';

const SCREEN_HEIGHT = Dimensions.get('window').height;
/** Default sheet position — the map is fitted into the space above it. */
const SHEET_DEFAULT_RATIO = 0.5;
/** Height of the summary bar overlay below the status bar. */
const OVERLAY_HEIGHT = 80;

function keyExtractor(trip: TripResult) {
  return trip.id;
}

/** Isolated from list/filter state so MapLibre is not re-rendered on every results update. */
const SearchResultsRouteMap = React.memo(function SearchResultsRouteMap({
  fitPadding,
}: {
  fitPadding: { top: number; bottom: number };
}) {
  const origin = useTripSearchStore((state) => state.origin);
  const destination = useTripSearchStore((state) => state.destination);

  return (
    <RouteMap
      height={SCREEN_HEIGHT}
      origin={origin}
      destination={destination}
      showDetailTags={false}
      interactive
      fitPadding={fitPadding}
      mapVariant="preview"
    />
  );
});

export default function TripSearchResultsScreen() {
  const insets = useSafeAreaInsets();
  const r = useTripResults();

  const sheetRef = useRef<BottomSheet>(null);
  // Peek (just the filter row), half (default — map + a few results), and
  // near-full (mostly list, map barely peeking) snap positions.
  const snapPoints = useMemo(() => ['14%', `${SHEET_DEFAULT_RATIO * 100}%`, '90%'], []);

  // Keep the route inside the visible band between the top overlay and the sheet.
  const fitPadding = useMemo(
    () => ({
      top: insets.top + OVERLAY_HEIGHT + 24,
      bottom: SCREEN_HEIGHT * SHEET_DEFAULT_RATIO + 24,
    }),
    [insets.top],
  );

  const renderItem = useCallback(
    ({ item }: { item: TripResult }) => (
      <TripResultCard trip={item} requestedAt={r.requestedAt} onOpen={r.openTrip} />
    ),
    [r.openTrip, r.requestedAt],
  );

  return (
    <View className="flex-1 bg-white">
      {/* ── Full-screen map background — revealed as the sheet below is dragged down ── */}
      <SearchResultsRouteMap fitPadding={fitPadding} />

      {/* ── Top overlay: back + search summary (tap to edit) ── */}
      <SafeAreaView edges={['top']} className="absolute top-0 left-0 right-0">
        <SearchSummaryBar
          routeLabel={r.routeLabel}
          whenLabel={r.whenLabel}
          onBack={r.editSearch}
          onEdit={r.editSearch}
        />
      </SafeAreaView>

      {/* ── Draggable bottom sheet with trip results — pull down to see the map ── */}
      <BottomSheet
        ref={sheetRef}
        index={1}
        snapPoints={snapPoints}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.sheetBackground}
      >
        <ResultsFilterPills value={r.filter} onChange={r.setFilter} />

        <View className="flex-row justify-between items-center px-5 pb-2">
          <Text className="text-xs text-muted">
            {r.hasTripNearRequestedTime ? 'Tìm thấy ' : ''}
            <Text className="font-bold text-ink">{r.results.length} chuyến</Text>
            {r.hasTripNearRequestedTime ? ' gần giờ bạn chọn' : ' gần nhất'}
          </Text>
          <TouchableOpacity
            onPress={() => sheetRef.current?.snapToIndex(2)}
            hitSlop={8}
            accessibilityRole="button"
          >
            <Text className="text-xs font-bold text-brand-700">Xem tất cả ▲</Text>
          </TouchableOpacity>
        </View>

        {/* Nothing near the requested time — say it instead of silently showing other days */}
        {!r.hasTripNearRequestedTime && (
          <View className="mx-5 mb-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 flex-row items-start">
            <CalendarClock size={16} color={colors.warning} style={styles.walletIcon} />
            <Text className="flex-1 ml-2 text-xs text-amber-900">
              Không có chuyến lúc <Text className="font-bold">{r.requestedLabel}</Text>. Đây là các
              chuyến gần nhất.
            </Text>
          </View>
        )}

        {/* System fare estimate — shown once for the whole list */}
        {r.fareEstimate && (
          <View className="mx-5 mb-2 bg-brand-50 rounded-xl px-3 py-2.5 flex-row items-start">
            <Wallet size={16} color={colors.primary} style={styles.walletIcon} />
            <View className="flex-1 ml-2">
              <Text className="text-xs text-ink">
                Giá dự kiến{' '}
                <Text className="font-bold text-brand-900">{formatFareRange(r.fareEstimate)}</Text>
                /người
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                Giá chính xác theo điểm đón/trả của từng tài xế, xem trong chi tiết chuyến.
              </Text>
            </View>
          </View>
        )}

        <BottomSheetFlatList
          data={r.results}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={[styles.listContent, { paddingBottom: 24 + insets.bottom }]}
          showsVerticalScrollIndicator={false}
          refreshing={Boolean(r.loading)}
          onRefresh={r.refetch}
          ListEmptyComponent={
            r.loading ? (
              <View className="py-12 items-center justify-center">
                <ActivityIndicator size="large" color={colors.primary} />
                <Text className="text-xs text-muted mt-3">Đang tìm các chuyến đi phù hợp...</Text>
              </View>
            ) : r.error ? (
              <View className="py-8 px-4 items-center justify-center">
                <Text className="text-base font-bold text-ink text-center">
                  Không thể tìm chuyến
                </Text>
                <Text className="text-xs text-muted text-center mt-1.5 leading-relaxed px-4">
                  {r.error.message.includes('Network')
                    ? 'Không kết nối được Backend. Kiểm tra server đang chạy và adb reverse tcp:3000 tcp:3000.'
                    : r.error.message}
                </Text>
                <TouchableOpacity
                  onPress={() => r.refetch()}
                  className="mt-5 bg-brand-700 px-6 py-3 rounded-xl"
                  accessibilityRole="button"
                  accessibilityLabel="Thử tìm lại"
                >
                  <Text className="text-sm font-bold text-white">Thử lại</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="py-8 px-4 items-center justify-center">
                <View className="w-14 h-14 rounded-full bg-gray-100 items-center justify-center mb-3">
                  <CalendarClock size={28} color={colors.textMuted} />
                </View>
                <Text className="text-base font-bold text-ink text-center">
                  Chưa có chuyến đi phù hợp
                </Text>
                <Text className="text-xs text-muted text-center mt-1.5 leading-relaxed px-4">
                  Hiện chưa có tài xế nào đăng chuyến quanh khung giờ này. Bạn có thể mở rộng thời
                  gian hoặc thử đổi điểm đón/trả.
                </Text>
                <TouchableOpacity
                  onPress={r.editSearch}
                  className="mt-5 bg-brand-700 px-6 py-3 rounded-xl flex-row items-center"
                  accessibilityRole="button"
                  accessibilityLabel="Đổi thời gian hoặc điểm đón"
                >
                  <Text className="text-sm font-bold text-white">Đổi thời gian hoặc điểm đón</Text>
                </TouchableOpacity>
              </View>
            )
          }
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  handle: { backgroundColor: colors.borderStrong, width: 48 },
  sheetBackground: { borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  walletIcon: { marginTop: 1 },
  listContent: { paddingHorizontal: 20, paddingTop: 4 },
});
