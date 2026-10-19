import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useMyTrips } from '@/hooks/use-my-trips';
import { MyTripList } from '@/components/trips/my-trip-list';
import { colors } from '@/theme/colors';

export default function TripHistoryScreen() {
  const router = useRouter();
  const trips = useMyTrips('history');
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quay lại Tài khoản"
          onPress={() => router.back()}
          style={styles.back}
        >
          <ChevronLeft size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Lịch sử chuyến đi</Text>
      </View>
      <MyTripList
        trips={trips}
        history
        emptyMessage="Các chuyến đã hoàn thành, hủy, từ chối hoặc hết hạn sẽ hiển thị tại đây."
      />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: colors.white,
  },
  back: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 21, fontWeight: '700', color: colors.text },
});
