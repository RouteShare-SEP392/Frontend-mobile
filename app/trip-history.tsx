import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useMyTrips } from '@/hooks/use-my-trips';
import { MyTripList } from '@/components/trips/my-trip-list';
import { colors } from '@/theme/colors';

export default function TripHistoryScreen() {
  const trips = useMyTrips('history');
  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="Lịch sử chuyến đi" />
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
});
