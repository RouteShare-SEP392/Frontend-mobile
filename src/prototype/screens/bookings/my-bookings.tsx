// SRS #12 My Bookings — grouped by status (3.2.19).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ticket } from 'lucide-react-native';
import { ProtoScreen } from '../../kit/layout';
import { Card, EmptyState, Segmented } from '../../kit/primitives';
import { StatusBadge } from '../../kit/composites';
import { BOOKINGS, type BookingStatus } from '../../mock/data';
import { useGo } from '../../navigation';

const TABS: Record<string, BookingStatus[]> = {
  'Sắp tới': ['PENDING', 'CONFIRMED', 'ON_BOARD'],
  'Hoàn thành': ['COMPLETED'],
  'Đã hủy': ['CANCELLED', 'REJECTED', 'EXPIRED', 'NO_SHOW'],
};

export function MyBookingsScreen() {
  const go = useGo();
  const [tab, setTab] = useState('Sắp tới');
  const items = BOOKINGS.filter((booking) => TABS[tab].includes(booking.status));

  return (
    <ProtoScreen root title="Chuyến đi của tôi" subtitle="Vai trò hành khách">
      <Segmented options={Object.keys(TABS)} value={tab} onChange={setTab} />
      <View className="mt-4">
        {items.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title="Chưa có chuyến nào"
            body="Các chuyến bạn đặt sẽ hiển thị tại đây."
          />
        ) : (
          items.map((booking) => (
            <Pressable
              key={booking.id}
              onPress={() =>
                go(booking.status === 'PENDING' ? 'booking-pending' : 'booking-detail')
              }
              className="mb-3"
            >
              <Card>
                <View className="flex-row justify-between items-center">
                  <StatusBadge status={booking.status} />
                  <Text className="text-xs text-muted">{booking.trip.date}</Text>
                </View>
                <Text className="text-lg font-bold text-ink mt-2">
                  {booking.trip.departAt} → {booking.trip.arriveAt}
                </Text>
                <Text className="text-sm text-muted">
                  {booking.trip.pickup} → {booking.trip.dropoff}
                </Text>
                <Text className="text-xs text-muted mt-2">
                  {booking.trip.driver} · {booking.seats} ghế
                </Text>
              </Card>
            </Pressable>
          ))
        )}
      </View>
    </ProtoScreen>
  );
}
