import React from 'react';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useMyTrips } from '@/hooks/use-my-trips';
import { MyTripList } from '@/components/trips/my-trip-list';

export default function TripHistoryScreen() {
  const trips = useMyTrips('history');
  return (
    <Screen header={<ScreenHeader title="Lịch sử chuyến đi" />}>
      <MyTripList
        trips={trips}
        history
        emptyMessage="Các chuyến đã hoàn thành, hủy, từ chối hoặc hết hạn sẽ hiển thị tại đây."
      />
    </Screen>
  );
}
