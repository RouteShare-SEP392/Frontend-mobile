import React, { useCallback } from 'react';
import { SectionList, Text, View, Pressable, StyleSheet, RefreshControl } from 'react-native';
import type { SectionListRenderItem } from 'react-native';
import type { useMyTrips } from '@/hooks/use-my-trips';
import type { MyTripEntry, MyTripSection } from '@/lib/my-trip-list';
import { BookingCard } from './booking-card';
import { PublishedTripCard } from './published-trip-card';
import { StartTripButton } from '@/components/active-trip/start-trip-button';
import { colors } from '@/theme/colors';
import { EmptyState } from '@/components/ui/primitives';
import { LoadingState } from '@/components/ui/states';
import { Button } from '@/components/ui/button';

interface Props {
  trips: ReturnType<typeof useMyTrips>;
  emptyMessage: string;
}

export function MyTripList({ trips, emptyMessage }: Props) {
  const { openBooking, openChat, openPublishedTrip } = trips;
  const renderItem = useCallback<SectionListRenderItem<MyTripEntry, MyTripSection>>(
    ({ item }) =>
      item.kind === 'booking' ? (
        <BookingCard booking={item.booking} onOpen={openBooking} onOpenChat={openChat} />
      ) : (
        <View>
          <PublishedTripCard
            trip={item.trip}
            onOpen={openPublishedTrip}
            pendingCount={trips.pendingCountByTrip[item.trip.id] ?? 0}
          />
          {(item.trip.status === 'PUBLISHED' || item.trip.status === 'IN_PROGRESS') && (
            <StartTripButton
              tripId={item.trip.id}
              status={item.trip.status}
              departureTime={item.trip.departureTime}
            />
          )}
        </View>
      ),
    [openBooking, openChat, openPublishedTrip, trips.pendingCountByTrip],
  );
  return (
    <View style={styles.container}>
      <SectionList<MyTripEntry, MyTripSection>
        sections={trips.sections}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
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
          void trips.loadMoreBookings().catch(() => {});
        }}
        onEndReachedThreshold={0.3}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.content}
        renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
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
          ) : trips.error ? undefined : (
            <EmptyState
              art="car-empty"
              title="Chưa có chuyến đi"
              body={emptyMessage}
              action={<Button onPress={trips.openSearch}>Tìm chuyến</Button>}
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden' },
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  section: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
    paddingTop: 20,
    paddingBottom: 12,
  },
  error: { padding: 12, borderRadius: 12, backgroundColor: colors.surfaceMuted, marginTop: 16 },
  errorText: { color: colors.danger, fontSize: 13 },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  link: { fontWeight: '600', color: colors.primary },
});
