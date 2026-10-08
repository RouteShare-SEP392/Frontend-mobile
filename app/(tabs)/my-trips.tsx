import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  FlatList,
  StyleSheet,
  RefreshControl,
  type ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertCircle, Car, PlusCircle } from 'lucide-react-native';
import { useMyTrips, type MyTripsTab } from '@/hooks/use-my-trips';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { BookingCard } from '@/components/trips/booking-card';
import { PublishedTripCard } from '@/components/trips/published-trip-card';
import { MyBooking } from '@/types/booking';
import { colors } from '@/theme/colors';

const TABS: { key: MyTripsTab; label: string }[] = [
  { key: 'upcoming', label: 'Sắp tới' },
  { key: 'history', label: 'Lịch sử' },
];

function keyExtractor(booking: MyBooking) {
  return booking.id;
}

export default function MyTripsScreen() {
  const {
    activeTab,
    setActiveTab,
    bookings,
    publishedTrips,
    publishedTripsLoading,
    publishedTripsError,
    refetchPublishedTrips,
    openChat,
    openBooking,
    openSearch,
    openPublish,
    openPublishedTrip,
  } = useMyTrips();
  const isDriverApproved = useIsDriverApproved();

  const renderItem = useCallback<ListRenderItem<MyBooking>>(
    ({ item }) => <BookingCard booking={item} onOpen={openBooking} onOpenChat={openChat} />,
    [openBooking, openChat],
  );

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="px-5 pt-4 pb-4 bg-white border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-ink">Chuyến đi của tôi</Text>
          {isDriverApproved && (
            <TouchableOpacity
              onPress={openPublish}
              className="w-10 h-10 rounded-full bg-brand-50 items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel="Đăng chuyến mới"
            >
              <PlusCircle size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Tab switchers */}
        <View className="flex-row mt-4 bg-gray-100 p-1 rounded-xl">
          {TABS.map(({ key, label }) => {
            const isActive = activeTab === key;
            return (
              // Static StyleSheet instead of a toggled className: NativeWind can
              // fail to re-apply/keep press handling when shadow classes change.
              <Pressable
                key={key}
                onPress={() => setActiveTab(key)}
                style={[styles.tab, isActive && styles.tabActive]}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
              >
                <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={bookings}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={publishedTripsLoading}
            onRefresh={() => refetchPublishedTrips()}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          publishedTrips.length > 0 || publishedTripsError ? (
            <View className="mb-2">
              <Text className="text-sm font-bold text-ink mb-3">Chuyến bạn đăng</Text>
              {publishedTripsError && (
                <View className="bg-red-50 border border-red-200 rounded-2xl p-3 mb-3 flex-row items-center">
                  <AlertCircle size={18} color="#ef4444" />
                  <Text className="text-xs text-red-700 ml-2 flex-1">
                    {publishedTripsError.message ||
                      'Không thể tải danh sách chuyến đi lúc này. Kéo xuống để thử lại.'}
                  </Text>
                </View>
              )}
              {publishedTrips.map((trip) => (
                <PublishedTripCard key={trip.id} trip={trip} onOpen={openPublishedTrip} />
              ))}
              {bookings.length > 0 && (
                <Text className="text-sm font-bold text-ink mt-2 mb-3">Chuyến bạn đặt</Text>
              )}
            </View>
          ) : null
        }
        ListEmptyComponent={
          publishedTrips.length > 0 ? null : (
            <View className="items-center justify-center py-16">
              <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-3">
                <Car size={28} color={colors.textSubtle} />
              </View>
              <Text className="text-sm font-semibold text-ink">Chưa có chuyến đi nào</Text>
              <Text className="text-xs text-muted mt-1 text-center max-w-[240px]">
                {activeTab === 'upcoming'
                  ? 'Bạn chưa đặt chỗ chuyến đi nào sắp khởi hành.'
                  : 'Lịch sử các chuyến đi sẽ hiển thị tại đây.'}
              </Text>
              {activeTab === 'upcoming' && (
                <TouchableOpacity
                  onPress={openSearch}
                  className="mt-4 bg-brand-700 px-4 py-2.5 rounded-xl"
                  accessibilityRole="button"
                >
                  <Text className="text-white text-xs font-bold">Tìm chuyến</Text>
                </TouchableOpacity>
              )}
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tab: {
    flex: 1,
    minHeight: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOpacity: 0.06,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  tabLabel: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  tabLabelActive: { color: colors.primary },
  listContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },
});
