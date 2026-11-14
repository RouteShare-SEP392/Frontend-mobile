// B22 Driver Trip Detail — confirmed passengers, requests, edit/cancel/start (3.2.11).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Play } from '@/prototype/icon-styles/solid-icons';
import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Badge, Card, ListRow, SectionTitle } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { PersonRow, RouteTimeline } from '../../kit/composites';
import { PASSENGERS } from '../../mock/data';
import { useGo } from '../../navigation';

export function DriverTripDetailScreen() {
  const go = useGo();
  const confirmed = PASSENGERS.filter((p) => p.status !== 'PENDING');
  return (
    <ProtoScreen
      title="Chuyến T2 16/11 · 07:05"
      subtitle="Đang mở nhận khách"
      footer={
        <Button leftIcon={Play} onPress={() => go('start-trip')}>
          Bắt đầu chuyến
        </Button>
      }
    >
      <View className="-mx-4 -mt-4 mb-4">
        <MapMock height={170} stops={1} />
      </View>
      <Card>
        <RouteTimeline
          points={[
            { label: 'Vincom Thủ Đức', time: '07:05', kind: 'origin' },
            { label: 'Trạm dừng nghỉ Cầu Sài Gòn', time: '07:30', kind: 'rest' },
            { label: 'Chợ Bến Thành', time: '07:47', kind: 'dropoff' },
          ]}
        />
      </Card>

      <Pressable onPress={() => go('booking-requests')}>
        <Card className="mt-3 flex-row items-center bg-warning-soft border-warning-soft">
          <Text className="flex-1 text-sm font-semibold text-warning-strong">
            1 yêu cầu đặt chỗ đang chờ duyệt
          </Text>
          <Text className="text-sm font-semibold text-primary">Xem</Text>
        </Card>
      </Pressable>

      <SectionTitle title={`Hành khách đã xác nhận (${confirmed.length})`} />
      {confirmed.map((passenger) => (
        <Card key={passenger.id} className="mb-2">
          <PersonRow
            name={passenger.name}
            caption={`${passenger.pickup} → ${passenger.dropoff}`}
            onChat={() => go('chat')}
            onCall={() => undefined}
          />
          <View className="mt-2">
            <Badge label={`${passenger.seats} ghế`} tone="neutral" />
          </View>
        </Card>
      ))}

      <SectionTitle title="Quản lý chuyến" />
      <Card className="py-1">
        <ListRow
          glyph="pencil"
          title="Chỉnh sửa"
          subtitle="Đóng sửa 30 phút trước giờ đi"
          onPress={() => go('edit-trip')}
        />
        <ListRow glyph="cancel" title="Hủy chuyến" danger onPress={() => go('cancel-trip')} />
      </Card>
    </ProtoScreen>
  );
}
