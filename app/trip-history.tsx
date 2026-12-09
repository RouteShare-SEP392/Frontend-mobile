import React from 'react';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useMyTrips } from '@/hooks/use-my-trips';
import { TripHistoryList } from '@/components/trips/trip-history-list';

export default function TripHistoryScreen() {
  const trips = useMyTrips('history');
  return (
    <Screen header={<ScreenHeader title="Lịch sử chuyến đi" />}>
      <TripHistoryList
        trips={trips}
        emptyMessage="Các chuyến đã hoàn thành, hủy, từ chối hoặc hết hạn sẽ hiển thị tại đây."
      />
    </Screen>
  );
}
