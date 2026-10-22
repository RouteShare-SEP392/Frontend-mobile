import React, { useCallback } from 'react';
import { SectionList, Text, View, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import type { SectionListRenderItem } from 'react-native';
import type { useMyTrips } from '@/hooks/use-my-trips';
import type { MyTripEntry, MyTripSection } from '@/lib/my-trip-list';
import { BookingCard } from './booking-card';
import { PublishedTripCard } from './published-trip-card';
import { colors } from '@/theme/colors';

interface Props {
  trips: ReturnType<typeof useMyTrips>;
  emptyMessage: string;
  history?: boolean;
}
export function MyTripList({ trips, emptyMessage, history }: Props) {
  const { openBooking, openChat, openPublishedTrip } = trips;
  const renderItem = useCallback<SectionListRenderItem<MyTripEntry, MyTripSection>>(
    ({ item }) =>
      item.kind === 'booking' ? (
        <BookingCard booking={item.booking} onOpen={openBooking} onOpenChat={openChat} />
      ) : (
        <PublishedTripCard
          trip={item.trip}
          onOpen={openPublishedTrip}
          pendingCount={trips.pendingCountByTrip[item.trip.id] ?? 0}
        />
      ),
    [openBooking, openChat, openPublishedTrip, trips.pendingCountByTrip],
  );
  return (
    <SectionList<MyTripEntry, MyTripSection>
      sections={trips.sections}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      refreshing={trips.loading}
      onRefresh={() => {
        void trips.refresh().catch(() => {});
      }}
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
            <Text style={styles.errorText}>Không thể tải đầy đủ chuyến đi. Vui lòng thử lại.</Text>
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
          <ActivityIndicator color={colors.primary} style={styles.empty} />
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {history ? 'Chưa có lịch sử chuyến đi' : 'Chưa có chuyến đi'}
            </Text>
            <Text style={styles.hint}>{emptyMessage}</Text>
            {!history && (
              <Pressable
                onPress={trips.openSearch}
                accessibilityRole="button"
                style={styles.button}
              >
                <Text style={styles.link}>Tìm chuyến</Text>
              </Pressable>
            )}
          </View>
        )
      }
    />
  );
}
const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  section: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
    paddingTop: 20,
    paddingBottom: 12,
  },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 60 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  hint: { color: colors.textSecondary, fontSize: 13, textAlign: 'center' },
  error: { padding: 12, borderRadius: 12, backgroundColor: colors.surfaceMuted, marginTop: 16 },
  errorText: { color: colors.danger, fontSize: 13 },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  link: { fontWeight: '600', color: colors.primary },
});
