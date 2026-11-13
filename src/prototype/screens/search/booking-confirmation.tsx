// SRS #11 Booking Confirmation — segment, seats, estimated cost, payment method (3.2.15).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Banknote, Minus, Plus, Wallet } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Card, KeyValue, ListRow, Radio, SectionTitle } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { RouteTimeline } from '../../kit/composites';
import { TRIPS, formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function BookingConfirmationScreen() {
  const go = useGo();
  const trip = TRIPS[0];
  const [seats, setSeats] = useState(1);
  const [method, setMethod] = useState<'wallet' | 'cash'>('cash');

  return (
    <ProtoScreen
      title="Xác nhận chặng đi"
      footer={
        <Button
          onPress={() => go('booking-pending')}
        >{`Gửi yêu cầu · ${formatVnd(trip.price * seats)}`}</Button>
      }
    >
      <View className="-mx-4 -mt-4 mb-4">
        <MapMock height={170} />
      </View>
      <Card>
        <RouteTimeline
          points={[
            { label: trip.pickup, time: `Đón ${trip.departAt}`, kind: 'pickup' },
            { label: trip.dropoff, time: `Trả ${trip.arriveAt}`, kind: 'dropoff' },
          ]}
        />
        <View className="flex-row items-center justify-between">
          <Text className="text-[15px] text-ink">Số ghế</Text>
          <View className="flex-row items-center">
            <Pressable
              onPress={() => setSeats(Math.max(1, seats - 1))}
              accessibilityLabel="Giảm ghế"
              className="w-11 h-11 rounded-full bg-neutral-100 items-center justify-center"
            >
              <Icon icon={Minus} size="md" />
            </Pressable>
            <Text className="text-lg font-bold text-ink mx-4">{seats}</Text>
            <Pressable
              onPress={() => setSeats(Math.min(trip.seatsLeft, seats + 1))}
              accessibilityLabel="Tăng ghế"
              className="w-11 h-11 rounded-full bg-neutral-100 items-center justify-center"
            >
              <Icon icon={Plus} size="md" />
            </Pressable>
          </View>
        </View>
      </Card>

      <SectionTitle
        title="Chi phí ước tính"
        action={
          <Pressable onPress={() => go('fare-breakdown')}>
            <Text className="text-sm font-semibold text-primary">Chi tiết chi phí</Text>
          </Pressable>
        }
      />
      <Card>
        <KeyValue label="Quãng đường của bạn" value="12,4 km" />
        <KeyValue label="Đơn giá chia sẻ" value="3.400 đ/km" />
        <KeyValue label={`Tối đa (${seats} ghế)`} value={formatVnd(trip.price * seats)} strong />
        <Text className="text-xs text-muted mt-1">
          Chi phí có thể giảm nếu có thêm người đi cùng chặng.
        </Text>
      </Card>

      <SectionTitle title="Phương thức thanh toán" />
      <Card>
        <ListRow
          icon={Banknote}
          title="Tiền mặt / chuyển khoản"
          subtitle="Trả trực tiếp cho tài xế"
          onPress={() => setMethod('cash')}
          right={<Radio on={method === 'cash'} />}
        />
        <ListRow
          icon={Wallet}
          title="Ví RouteShare"
          subtitle="Số dư 450.000 đ"
          onPress={() => setMethod('wallet')}
          right={<Radio on={method === 'wallet'} />}
        />
      </Card>
    </ProtoScreen>
  );
}
