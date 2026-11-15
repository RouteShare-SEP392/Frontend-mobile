import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus } from 'lucide-react-native';
import { useMyTrips, type MyTripsTab } from '@/hooks/use-my-trips';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { MyTripList } from '@/components/trips/my-trip-list';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/icon';

export default function MyTripsScreen() {
  const trips = useMyTrips();
  const isDriverApproved = useIsDriverApproved();
  const tabs: { key: MyTripsTab; label: string; count: number }[] = [
    { key: 'today', label: 'Hôm nay', count: trips.todayCount },
    { key: 'upcoming', label: 'Sắp tới', count: trips.upcomingCount },
  ];
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>Chuyến đi của tôi</Text>
            <Text style={styles.hint}>
              {trips.activeTab === 'today'
                ? trips.days[0].label
                : '7 ngày tiếp theo · theo giờ khởi hành'}
            </Text>
          </View>
          {isDriverApproved && (
            <Pressable
              onPress={trips.openPublish}
              accessibilityRole="button"
              accessibilityLabel="Đăng chuyến mới"
              style={styles.add}
            >
              <Icon icon={Plus} size="md" tone="primary" />
            </Pressable>
          )}
        </View>
        <View style={styles.tabs}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => trips.setActiveTab(tab.key)}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: trips.activeTab === tab.key }}
              style={[styles.tab, trips.activeTab === tab.key && styles.activeTab]}
            >
              <Text style={[styles.tabText, trips.activeTab === tab.key && styles.activeText]}>
                {tab.label} · {tab.count}
              </Text>
            </Pressable>
          ))}
        </View>
        {trips.activeTab === 'upcoming' && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dayRow}
          >
            {[{ key: '', shortLabel: 'Tất cả' }, ...trips.days.slice(1)].map((day) => {
              const count = trips.upcomingCounts?.get(day.key) ?? 0;
              return (
                <Pressable
                  key={day.key}
                  accessibilityRole="button"
                  accessibilityLabel={`Lọc ngày ${day.shortLabel}${count ? `, ${count} chuyến` : ''}`}
                  accessibilityState={{ selected: (trips.selectedDay ?? '') === day.key }}
                  onPress={() => trips.setSelectedDay(day.key || null)}
                  style={[styles.day, (trips.selectedDay ?? '') === day.key && styles.selectedDay]}
                >
                  <Text style={styles.dayText}>{day.shortLabel}</Text>
                  {count > 0 && (
                    <View style={styles.dayCountBadge}>
                      <Text style={styles.dayCountText}>{count}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>
      <MyTripList
        trips={trips}
        emptyMessage={
          trips.activeTab === 'today'
            ? 'Bạn chưa có chuyến khởi hành hôm nay.'
            : trips.selectedDay
              ? 'Không có chuyến trong ngày đã chọn.'
              : 'Bạn chưa có chuyến trong 7 ngày tiếp theo.'
        }
      />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: colors.surface,
    gap: 16,
  },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  hint: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
  add: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    padding: 4,
  },
  tab: { flex: 1, minHeight: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: colors.surface },
  tabText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  activeText: { color: colors.primary, fontWeight: '700' },
  dayRow: { gap: 8 },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  selectedDay: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  dayCountBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCountText: { fontSize: 11, fontWeight: '700', color: colors.white },
  dayText: { fontSize: 12, color: colors.text, fontWeight: '600' },
});
