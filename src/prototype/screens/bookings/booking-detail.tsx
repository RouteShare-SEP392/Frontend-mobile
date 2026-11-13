// SRS #13 Booking Detail — status, trip info, co-riders, pickup/dropoff, current cost.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { CreditCard, Flag, Navigation, Receipt } from 'lucide-react-native';
import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Avatar, Button, Card, KeyValue, ListRow, SectionTitle } from '../../kit/primitives';
import { PersonRow, RouteTimeline, StatusBadge } from '../../kit/composites';
import { BOOKINGS, PASSENGERS, formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function BookingDetailScreen() {
  const go = useGo();
  const booking = BOOKINGS[1];
  const { trip } = booking;
  return (
    <ProtoScreen
      title="Chi tiết đặt chỗ"
      subtitle={`Mã ${booking.id.toUpperCase()}-2611`}
      footer={
        <View className="flex-row">
          <Button
            label="Hủy đặt chỗ"
            variant="ghost"
            className="flex-1 mr-2"
            onPress={() => go('cancel-booking')}
          />
          <Button
            label="Theo dõi chuyến"
            Icon={Navigation}
            className="flex-1"
            onPress={() => go('live-tracking')}
          />
        </View>
      }
    >
      <View className="-mx-4 -mt-4 mb-4">
        <MapMock height={160} />
      </View>
      <Card>
        <View className="flex-row justify-between items-center mb-3">
          <StatusBadge status={booking.status} />
          <Text className="text-xs text-muted">{trip.date}</Text>
        </View>
        <RouteTimeline
          points={[
            { label: trip.pickup, time: `Hẹn đón ${trip.departAt}`, kind: 'pickup' },
            { label: trip.dropoff, time: `Dự kiến ${trip.arriveAt}`, kind: 'dropoff' },
          ]}
        />
      </Card>

      <SectionTitle title="Tài xế" />
      <Card>
        <PersonRow
          name={trip.driver}
          caption={`${trip.vehicle} · ${trip.plate}`}
          rating={trip.rating}
          onChat={() => go('chat')}
          onCall={() => undefined}
        />
      </Card>

      <SectionTitle title="Đi cùng chặng" />
      <Card className="flex-row">
        {PASSENGERS.slice(0, 2).map((passenger) => (
          <View key={passenger.id} className="items-center mr-5">
            <Avatar name={passenger.name} size={40} />
            <Text className="text-xs text-ink mt-1">{passenger.name.split(' ').pop()}</Text>
          </View>
        ))}
      </Card>

      <SectionTitle
        title="Chi phí hiện tại"
        action={
          <Pressable onPress={() => go('fare-breakdown')}>
            <Text className="text-sm font-semibold text-brand-700">Chi tiết chi phí</Text>
          </Pressable>
        }
      />
      <Card>
        <KeyValue label="Ghế đã đặt" value={`${booking.seats}`} />
        <KeyValue label="Chi phí chặng" value={formatVnd(trip.price)} strong />
        <ListRow
          Icon={CreditCard}
          title="Thanh toán"
          subtitle="Tiền mặt cho tài xế"
          onPress={() => go('pay-booking')}
        />
        <ListRow Icon={Receipt} title="Biên nhận" onPress={() => go('receipt-detail')} />
        <ListRow Icon={Flag} title="Báo cáo sự cố" onPress={() => go('report-issue')} />
      </Card>
    </ProtoScreen>
  );
}
