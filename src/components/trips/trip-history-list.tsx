import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type SectionListRenderItem,
} from 'react-native';
import type { useMyTrips } from '@/hooks/use-my-trips';
import {
  collapseHistoryRows,
  groupTripDays,
  historyOutcome,
  type HistoryOutcome,
  type HistoryRow,
  type MyTripEntry,
} from '@/lib/my-trip-list';
import { colors } from '@/theme/colors';
import { EmptyState } from '@/components/ui/primitives';
import { LoadingState } from '@/components/ui/states';
import { BookingHistoryRow, DriverTripHistoryRow } from './booking-history-row';
import { HistoryFilterBar, type HistoryRole } from './history-filter-bar';
import { RecurringCancelledGroup } from './recurring-cancelled-group';

interface HistorySection {
  title: string;
  data: HistoryRow[];
}

interface Props {
  trips: ReturnType<typeof useMyTrips>;
  emptyMessage: string;
}

export function TripHistoryList({ trips, emptyMessage }: Props) {
  const { openBooking, openPublishedTrip, rebook } = trips;
  const [role, setRole] = useState<HistoryRole | null>(null);
  const [outcome, setOutcome] = useState<HistoryOutcome | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<ReadonlySet<string>>(() => new Set());
  const [filterHeight, setFilterHeight] = useState(0);
  const [filtersHidden, setFiltersHidden] = useState(false);
  const [filterOffset] = useState(() => new Animated.Value(0));
  const scroll = useRef({ y: 0, hiddenDistance: 0 });

  const toggleRole = useCallback(
    (next: HistoryRole) => setRole((current) => (current === next ? null : next)),
    [],
  );
  const toggleOutcome = useCallback(
    (next: HistoryOutcome) => setOutcome((current) => (current === next ? null : next)),
    [],
  );
  const toggleGroup = useCallback((id: string) => {
    setExpandedGroups((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const onHistoryScroll = useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
      const maxY = Math.max(
        0,
        nativeEvent.contentSize.height - nativeEvent.layoutMeasurement.height,
      );
      const y = Math.max(0, Math.min(nativeEvent.contentOffset.y, maxY));
      const previous = scroll.current;
      const hiddenDistance =
        y === 0 ? 0 : Math.max(0, Math.min(filterHeight, previous.hiddenDistance + y - previous.y));
      const wasHidden = filterHeight > 0 && previous.hiddenDistance >= filterHeight;
      const hidden = filterHeight > 0 && hiddenDistance >= filterHeight;
      scroll.current = { y, hiddenDistance };
      filterOffset.setValue(hiddenDistance);
      if (hidden !== wasHidden) setFiltersHidden(hidden);
    },
    [filterHeight, filterOffset],
  );

  const sections = useMemo<HistorySection[]>(() => {
    const matching = trips.sections
      .flatMap((section) => section.data)
      .filter(
        (entry) =>
          (role === null || entry.kind === role) &&
          (outcome === null || historyOutcome(entry) === outcome),
      );
    return groupTripDays(matching).map((section) => ({
      title: section.title,
      data: collapseHistoryRows(section.data),
    }));
  }, [role, outcome, trips.sections]);

  const renderEntry = useCallback(
    (entry: MyTripEntry) =>
      entry.kind === 'booking' ? (
        <BookingHistoryRow booking={entry.booking} onOpen={openBooking} onRebook={rebook} />
      ) : (
        <DriverTripHistoryRow trip={entry.trip} onOpen={openPublishedTrip} />
      ),
    [openBooking, openPublishedTrip, rebook],
  );

  const renderItem = useCallback<SectionListRenderItem<HistoryRow, HistorySection>>(
    ({ item }) => {
      if (item.type === 'entry') return renderEntry(item.entry);
      const expanded = expandedGroups.has(item.id);
      return (
        <RecurringCancelledGroup
          entries={item.entries}
          expanded={expanded}
          onToggle={() => toggleGroup(item.id)}
        >
          {item.entries.map((entry) => (
            <React.Fragment key={entry.id}>{renderEntry(entry)}</React.Fragment>
          ))}
        </RecurringCancelledGroup>
      );
    },
    [expandedGroups, renderEntry, toggleGroup],
  );

  const filtered = role !== null || outcome !== null;

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.filterBar,
          {
            transform: [{ translateY: Animated.multiply(filterOffset, -1) }],
            opacity:
              filterHeight > 0
                ? filterOffset.interpolate({
                    inputRange: [0, filterHeight],
                    outputRange: [1, 0],
                    extrapolate: 'clamp',
                  })
                : 1,
          },
        ]}
        pointerEvents={filtersHidden ? 'none' : 'auto'}
        accessibilityElementsHidden={filtersHidden}
        importantForAccessibility={filtersHidden ? 'no-hide-descendants' : 'auto'}
      >
        <HistoryFilterBar
          role={role}
          onRole={toggleRole}
          outcome={outcome}
          onOutcome={toggleOutcome}
          onLayout={setFilterHeight}
        />
      </Animated.View>
      <SectionList<HistoryRow, HistorySection>
        sections={sections}
        renderItem={renderItem}
        renderSectionHeader={({ section }) => (
          <View>
            {section !== sections[0] && <View className="mx-5 h-px bg-neutral-100" />}
            <Text style={styles.sectionTitle}>{section.title}</Text>
          </View>
        )}
        keyExtractor={(item) => item.id}
        style={styles.list}
        onScroll={onHistoryScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            progressViewOffset={filterHeight}
            refreshing={trips.loading && trips.sections.length > 0}
            onRefresh={() => {
              void trips.refresh().catch(() => {});
            }}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        onEndReached={() => {
          if (role !== 'published') void trips.loadMoreBookings().catch(() => {});
        }}
        onEndReachedThreshold={0.3}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={[styles.content, { paddingTop: filterHeight }]}
        ItemSeparatorComponent={() => <View className="mx-5 h-px bg-neutral-100" />}
        ListHeaderComponent={
          trips.error ? (
            <View style={styles.error}>
              <Text style={styles.errorText}>
                Không thể tải đầy đủ chuyến đi. Vui lòng thử lại.
              </Text>
              <Pressable
                onPress={() => {
                  void trips.refresh().catch(() => {});
                }}
                accessibilityRole="button"
                style={styles.button}
              >
                <Text style={styles.link}>Thử lại</Text>
              </Pressable>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          trips.initialLoading ? (
            <LoadingState />
          ) : trips.error ? undefined : filtered && trips.sections.length > 0 ? (
            <EmptyState
              art="history"
              artSurface
              title="Không có chuyến khớp bộ lọc"
              body="Thử bỏ bộ lọc để xem toàn bộ lịch sử."
            />
          ) : (
            <EmptyState
              art="history"
              artSurface
              title="Chưa có lịch sử chuyến đi"
              body={emptyMessage}
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden' },
  filterBar: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1 },
  list: { backgroundColor: colors.surface },
  content: { paddingBottom: 32, flexGrow: 1 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
    backgroundColor: colors.surface,
  },
  error: { padding: 12, borderRadius: 12, backgroundColor: colors.surfaceMuted, marginTop: 16 },
  errorText: { color: colors.danger, fontSize: 13 },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  link: { fontWeight: '600', color: colors.primary },
});
