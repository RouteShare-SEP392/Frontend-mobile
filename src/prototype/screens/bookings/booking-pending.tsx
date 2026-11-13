// B6 Booking Pending — approval countdown after sending a request (UC-11).
import React from 'react';
import { Text, View } from 'react-native';
import { Hourglass } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Card, KeyValue } from '../../kit/primitives';
import { RouteTimeline } from '../../kit/composites';
import { TRIPS, formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function BookingPendingScreen() {
  const go = useGo();
  const trip = TRIPS[0];
  return (
    <ProtoScreen
      title="Đã gửi yêu cầu"
      footer={
        <View className="flex-row">
          <Button
            label="Hủy yêu cầu"
            variant="ghost"
            className="flex-1 mr-2"
            onPress={() => go('cancel-booking')}
          />
          <Button label="Về trang chủ" className="flex-1" onPress={() => go('home', 'replace')} />
        </View>
      }
    >
      {/* Wolt-style progress ring */}
      <View className="items-center py-6">
        <View className="w-44 h-44 rounded-full border-[10px] border-amber-400 items-center justify-center bg-white">
          <Hourglass size={28} color={colors.warning} />
          <Text className="text-3xl font-bold text-ink mt-1">14:32</Text>
          <Text className="text-xs text-muted">còn lại để duyệt</Text>
        </View>
        <Text className="text-xl font-bold text-ink mt-5">Đang chờ tài xế duyệt</Text>
        <Text className="text-sm text-muted text-center mt-1 px-6">
          Yêu cầu sẽ hết hạn nếu tài xế không phản hồi trước thời hạn. Ghế chưa được giữ cho đến khi
          được duyệt.
        </Text>
      </View>
      <Card>
        <RouteTimeline
          points={[
            { label: trip.pickup, time: trip.departAt, kind: 'pickup' },
            { label: trip.dropoff, time: trip.arriveAt, kind: 'dropoff' },
          ]}
        />
        <KeyValue label="Tài xế" value={trip.driver} />
        <KeyValue label="Chi phí tối đa" value={formatVnd(trip.price)} strong />
      </Card>
    </ProtoScreen>
  );
}
