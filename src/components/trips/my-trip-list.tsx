import React, { useCallback } from 'react';
import { SectionList, Text, View, Pressable, StyleSheet, RefreshControl } from 'react-native';
import type { SectionListRenderItem } from 'react-native';
import type { useMyTrips } from '@/hooks/use-my-trips';
import type { MyTripEntry, MyTripSection } from '@/lib/my-trip-list';
import { BookingCard } from './booking-card';
import { BookingHistoryRow, DriverTripHistoryRow } from './booking-history-row';
import { PublishedTripCard } from './published-trip-card';
import { colors } from '@/theme/colors';
import { EmptyState } from '@/components/ui/primitives';
import { LoadingState } from '@/components/ui/states';
import { Button } from '@/components/ui/button';
import { UberGlyph } from '@/components/ui/uber-glyph';

interface Props {
  trips: ReturnType<typeof useMyTrips>;
  emptyMessage: string;
  history?: boolean;
}
export function MyTripList({ trips, emptyMessage, history }: Props) {
  const { openBooking, openChat, openPublishedTrip, rebook } = trips;
  const [historyRole, setHistoryRole] = React.useState<MyTripEntry['kind'] | null>(null);
  const renderItem = useCallback<SectionListRenderItem<MyTripEntry, MyTripSection>>(
    ({ item }) =>
      item.kind === 'booking' ? (
        history ? (
          <BookingHistoryRow booking={item.booking} onOpen={openBooking} onRebook={rebook} />
        ) : (
          <BookingCard booking={item.booking} onOpen={openBooking} onOpenChat={openChat} />
        )
      ) : history ? (
        <DriverTripHistoryRow trip={item.trip} onOpen={openPublishedTrip} />
      ) : (
        <PublishedTripCard
          trip={item.trip}
          onOpen={openPublishedTrip}
          pendingCount={trips.pendingCountByTrip[item.trip.id] ?? 0}
        />
      ),
    [openBooking, openChat, openPublishedTrip, rebook, trips.pendingCountByTrip, history],
  );
  const sections = React.useMemo<MyTripSection[]>(() => {
    if (!history) return trips.sections;
    const data = trips.sections
      .flatMap((section) => section.data)
      .filter(({ kind }) => historyRole === null || kind === historyRole);
    return data.length ? [{ title: '', data }] : [];
  }, [history, historyRole, trips.sections]);
  return (
    <>
      {history && (
        <View className="flex-row gap-2 bg-surface px-5 pb-2 pt-3" accessibilityRole="tablist">
          {(['published', 'booking'] as const).map((role) => {
            const selected = historyRole === role;
            const driver = role === 'published';
            return (
              <Pressable
                key={role}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setHistoryRole((current) => (current === role ? null : role))}
                className={
                  'min-h-11 flex-row items-center gap-1.5 rounded-full border px-3 ' +
                  (selected ? 'border-primary bg-primary-soft' : 'border-border bg-surface')
                }
              >
                <UberGlyph
                  name={driver ? 'driver' : 'account'}
                  size={18}
                  tone={selected ? 'primary' : 'muted'}
                />
                <Text
                  className={selected ? 'font-semibold text-primary' : 'font-semibold text-ink'}
                >
                  {driver ? 'Tài xế' : 'Hành khách'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      <SectionList<MyTripEntry, MyTripSection>
        sections={sections}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        style={history ? styles.historyList : undefined}
        refreshControl={
          <RefreshControl
            refreshing={trips.loading && trips.sections.length > 0}
            onRefresh={() => {
              void trips.refresh().catch(() => {});
            }}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        onEndReached={() => {
          if (!history || historyRole !== 'published')
            void trips.loadMoreBookings().catch(() => {});
        }}
        onEndReachedThreshold={0.3}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={history ? styles.historyContent : styles.content}
        ItemSeparatorComponent={
          history ? () => <View className="mx-5 h-px bg-neutral-100" /> : undefined
        }
        renderSectionHeader={({ section }) =>
          history ? null : <Text style={styles.section}>{section.title}</Text>
        }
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
          ) : null
        }
        ListEmptyComponent={
          trips.loading ? (
            <LoadingState />
          ) : (
            <EmptyState
              art={history ? 'history' : 'car-empty'}
              artSurface={Boolean(history)}
              artSize={history ? 96 : 148}
              title={history ? 'Chưa có lịch sử chuyến đi' : 'Chưa có chuyến đi'}
              body={emptyMessage}
              action={!history ? <Button onPress={trips.openSearch}>Tìm chuyến</Button> : undefined}
            />
          )
        }
      />
    </>
  );
}
const styles = StyleSheet.create({
  historyList: { backgroundColor: colors.surface },
  historyContent: { paddingBottom: 32, flexGrow: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  section: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
    paddingTop: 20,
    paddingBottom: 12,
  },
  historySection: {
    paddingHorizontal: 20,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 60 },
  error: { padding: 12, borderRadius: 12, backgroundColor: colors.surfaceMuted, marginTop: 16 },
  errorText: { color: colors.danger, fontSize: 13 },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  link: { fontWeight: '600', color: colors.primary },
});
