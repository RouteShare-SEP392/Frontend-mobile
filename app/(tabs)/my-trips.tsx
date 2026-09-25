import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  FlatList,
  StyleSheet,
  type ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Car } from 'lucide-react-native';
import { useMyTrips, type MyTripsTab } from '@/hooks/use-my-trips';
import { BookingCard } from '@/components/trips/booking-card';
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
  const { activeTab, setActiveTab, bookings, openChat, openBooking, openSearch } = useMyTrips();

  const renderItem = useCallback<ListRenderItem<MyBooking>>(
    ({ item }) => <BookingCard booking={item} onOpen={openBooking} onOpenChat={openChat} />,
    [openBooking, openChat],
  );

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="px-5 pt-4 pb-4 bg-white border-b border-gray-100">
        <Text className="text-2xl font-bold text-ink">Chuyến đi của tôi</Text>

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
        ListEmptyComponent={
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
