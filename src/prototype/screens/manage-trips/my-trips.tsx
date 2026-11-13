// SRS #38 My Trips — driver trips by status: Open, Ongoing, Completed, Cancelled (3.2.11).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CarFront } from 'lucide-react-native';
import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, EmptyState, Segmented } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

const TRIPS = {
  'Sắp chạy': [
    {
      id: 'd1',
      date: 'T2 16/11 · 07:05',
      route: 'Thủ Đức → Quận 1',
      seats: '2/3 ghế đã đặt',
      pending: 1,
    },
    {
      id: 'd2',
      date: 'T3 17/11 · 07:05',
      route: 'Thủ Đức → Quận 1',
      seats: '0/3 ghế đã đặt',
      pending: 0,
    },
  ],
  'Đang chạy': [
    { id: 'd3', date: 'Hôm nay · 07:05', route: 'Thủ Đức → Quận 1', seats: '3/3 ghế', pending: 0 },
  ],
  'Hoàn thành': [
    { id: 'd4', date: '12/11 · 07:05', route: 'Thủ Đức → Quận 1', seats: '3 khách', pending: 0 },
  ],
  'Đã hủy': [],
} as const;

export function MyTripsScreen() {
  const go = useGo();
  const [tab, setTab] = useState<keyof typeof TRIPS>('Sắp chạy');
  const items = TRIPS[tab];

  return (
    <ProtoScreen root title="Chuyến của tôi" subtitle="Vai trò tài xế">
      <Segmented
        options={Object.keys(TRIPS)}
        value={tab}
        onChange={(value) => setTab(value as keyof typeof TRIPS)}
      />
      <View className="mt-4">
        {items.length === 0 ? (
          <>
            <EmptyState
              icon={CarFront}
              title="Chưa có chuyến"
              body="Các chuyến bạn đăng sẽ hiển thị tại đây."
            />
            <Button onPress={() => go('create-trip')}>Đăng chuyến mới</Button>
          </>
        ) : (
          items.map((trip) => (
            <Pressable
              key={trip.id}
              onPress={() =>
                go(
                  tab === 'Đang chạy'
                    ? 'active-trip'
                    : tab === 'Hoàn thành'
                      ? 'trip-summary'
                      : 'driver-trip-detail',
                )
              }
              className="mb-3"
            >
              <Card>
                <View className="flex-row justify-between items-center">
                  <Text className="text-xs text-muted">{trip.date}</Text>
                  {trip.pending > 0 ? (
                    <Badge label={`${trip.pending} yêu cầu chờ duyệt`} tone="warning" />
                  ) : null}
                </View>
                <Text className="text-lg font-bold text-ink mt-1">{trip.route}</Text>
                <Text className="text-sm text-muted">{trip.seats}</Text>
              </Card>
            </Pressable>
          ))
        )}
      </View>
    </ProtoScreen>
  );
}
