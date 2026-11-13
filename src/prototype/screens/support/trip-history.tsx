// SRS #29 Trip History — completed, cancelled, rejected, expired trips (3.2.30).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { History } from 'lucide-react-native';
import { ProtoScreen } from '../../kit/layout';
import { Card, EmptyState, Segmented, Stars } from '../../kit/primitives';
import { StatusBadge } from '../../kit/composites';
import { BOOKINGS, formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function TripHistoryScreen() {
  const go = useGo();
  const [role, setRole] = useState('Hành khách');
  const items =
    role === 'Hành khách'
      ? BOOKINGS.filter((b) => ['COMPLETED', 'CANCELLED'].includes(b.status))
      : [];

  return (
    <ProtoScreen title="Lịch sử chuyến đi">
      <Segmented options={['Hành khách', 'Tài xế']} value={role} onChange={setRole} />
      <View className="mt-4">
        {items.length === 0 ? (
          <EmptyState
            Icon={History}
            title="Chưa có lịch sử"
            body="Các chuyến đã hoàn thành, hủy, từ chối hoặc hết hạn sẽ hiển thị tại đây."
          />
        ) : (
          items.map((booking) => (
            <Pressable key={booking.id} onPress={() => go('booking-detail')} className="mb-3">
              <Card>
                <View className="flex-row justify-between items-center">
                  <StatusBadge status={booking.status} />
                  <Text className="text-xs text-muted">{booking.trip.date}</Text>
                </View>
                <Text className="text-[15px] font-semibold text-ink mt-2">
                  {booking.trip.pickup} → {booking.trip.dropoff}
                </Text>
                <View className="flex-row justify-between items-center mt-2">
                  <Text className="text-sm text-muted">{booking.trip.driver}</Text>
                  {booking.status === 'COMPLETED' ? (
                    <View className="flex-row items-center">
                      <Stars value={5} size={12} />
                      <Text className="text-sm font-bold text-ink ml-2">
                        {formatVnd(booking.trip.price)}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </Card>
            </Pressable>
          ))
        )}
      </View>
    </ProtoScreen>
  );
}
