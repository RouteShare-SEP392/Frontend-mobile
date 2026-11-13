// SRS #10 Trip Detail — route, stops, seats, vehicle, driver, Trust Score (3.2.14).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Briefcase, Car, Share2, ShieldCheck, Users } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Button, Card, KeyValue, ListRow, SectionTitle } from '../../kit/primitives';
import { PersonRow, RouteTimeline } from '../../kit/composites';
import { TRIPS, formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function TripDetailScreen() {
  const go = useGo();
  const trip = TRIPS[0];
  return (
    <ProtoScreen
      title="Chi tiết chuyến"
      subtitle={trip.date}
      right={
        <Pressable
          className="w-11 h-11 items-center justify-center"
          accessibilityLabel="Chia sẻ chuyến"
        >
          <Share2 size={20} color={colors.text} />
        </Pressable>
      }
      footer={
        <View className="flex-row items-center">
          <View className="flex-1">
            <Text className="text-xs text-muted">Ước tính tối đa</Text>
            <Text className="text-xl font-bold text-brand-700">{formatVnd(trip.price)}</Text>
          </View>
          <Button label="Chọn điểm và xem giá" onPress={() => go('booking-confirmation')} />
        </View>
      }
    >
      <View className="-mx-4 -mt-4 mb-4">
        <MapMock height={200} stops={1} />
      </View>
      <Card>
        <RouteTimeline
          points={[
            { label: 'Vincom Thủ Đức (xuất phát)', time: '07:05', kind: 'origin' },
            { label: trip.pickup, time: trip.departAt, kind: 'pickup' },
            { label: 'Trạm dừng nghỉ Cầu Sài Gòn', time: '07:30', kind: 'rest' },
            { label: trip.dropoff, time: trip.arriveAt, kind: 'dropoff' },
          ]}
        />
        <KeyValue label="Ghế còn trống" value={`${trip.seatsLeft} / 3`} />
        <KeyValue label="Duyệt yêu cầu" value="Tài xế duyệt thủ công" />
      </Card>

      <SectionTitle title="Tài xế" />
      <Card>
        <PersonRow
          name={trip.driver}
          caption={`${trip.rating} ★ · 128 chuyến`}
          rating={trip.rating}
        />
        <View className="flex-row items-center mt-3 bg-brand-50 rounded-xl p-3">
          <ShieldCheck size={18} color={colors.primary} />
          <Text className="text-sm text-brand-700 font-semibold ml-2">
            Trust Score {trip.trustScore}/100
          </Text>
        </View>
      </Card>

      <SectionTitle title="Phương tiện & lưu ý" />
      <Card>
        <ListRow Icon={Car} title={trip.vehicle} subtitle={`Biển số ${trip.plate}`} />
        <ListRow Icon={Briefcase} title="Hành lý" subtitle="1 balo nhỏ / người" />
        <ListRow Icon={Users} title="Giới hạn hành khách" subtitle="Không giới hạn giới tính" />
      </Card>
    </ProtoScreen>
  );
}
