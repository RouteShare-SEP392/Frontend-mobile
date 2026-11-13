// SRS #42 Active Trip — passenger list with status; next stop; overflow for breakdown (3.2.24–3.2.26).
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Coffee, EllipsisVertical, Navigation, ShieldAlert } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Badge, Card } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '../../kit/composites';
import { PASSENGERS } from '../../mock/data';
import { useGo } from '../../navigation';

export function ActiveTripScreen() {
  const go = useGo();
  const passengers = PASSENGERS.filter((p) => p.status !== 'PENDING');
  return (
    <ProtoScreen
      title="Chuyến đang chạy"
      subtitle="Thủ Đức → Quận 1 · 51H-123.45"
      scroll={false}
      right={
        <Pressable
          onPress={() => go('breakdown')}
          accessibilityLabel="Tùy chọn khác"
          className="w-11 h-11 items-center justify-center"
        >
          <Icon icon={EllipsisVertical} size="md" />
        </Pressable>
      }
    >
      <View>
        <MapMock height={240} vehicle stops={1} />
        <Pressable
          onPress={() => go('sos')}
          accessibilityLabel="SOS khẩn cấp"
          className="absolute right-4 top-4 w-12 h-12 rounded-full bg-danger items-center justify-center"
        >
          <Icon icon={ShieldAlert} size="lg" tone="on-primary" />
        </Pressable>
      </View>
      <ScrollView
        className="flex-1 -mt-5 bg-canvas rounded-t-3xl"
        contentContainerStyle={{ padding: 16 }}
      >
        <Card>
          <Text className="text-xs text-muted">Điểm tiếp theo · 1,2 km · 4 phút</Text>
          <Text className="text-lg font-bold text-ink mt-0.5">Đón Võ Ngọc Anh tại Cầu Sài Gòn</Text>
          <Text className="text-sm text-muted">Giờ hẹn 07:22</Text>
          <View className="flex-row mt-3">
            <Button
              leftIcon={Navigation}
              variant="secondary"
              className="flex-1 mr-2"
              onPress={() => go('navigation')}
            >
              Dẫn đường
            </Button>
            <Button className="flex-1" onPress={() => go('pickup-checkin')}>
              Đón khách
            </Button>
          </View>
        </Card>
        <Text className="text-xs font-bold text-muted uppercase mt-5 mb-2">Hành khách</Text>
        {passengers.map((passenger) => (
          <Card key={passenger.id} className="mb-2">
            <View className="flex-row items-center justify-between">
              <Text className="text-[15px] font-semibold text-ink">{passenger.name}</Text>
              <StatusBadge status={passenger.status} />
            </View>
            <Text className="text-xs text-muted mt-1">
              {passenger.pickup} → {passenger.dropoff}
            </Text>
            <View className="flex-row mt-3">
              {passenger.status === 'ON_BOARD' ? (
                <Button className="flex-1" onPress={() => go('dropoff')}>
                  Trả khách
                </Button>
              ) : (
                <>
                  <Button variant="outline" className="flex-1 mr-2" onPress={() => go('no-show')}>
                    Báo vắng mặt
                  </Button>
                  <Button className="flex-1" onPress={() => go('pickup-checkin')}>
                    Nhập mã
                  </Button>
                </>
              )}
            </View>
          </Card>
        ))}
        <View className="flex-row items-center mt-3">
          <Button
            leftIcon={Coffee}
            variant="outline"
            className="flex-1 mr-2"
            onPress={() => go('rest-stop')}
          >
            Dừng nghỉ
          </Button>
          <Button variant="secondary" className="flex-1" onPress={() => go('trip-summary')}>
            Kết thúc chuyến
          </Button>
        </View>
        <View className="mt-3">
          <Badge label="1 yêu cầu mới đang chờ" tone="warning" />
        </View>
      </ScrollView>
    </ProtoScreen>
  );
}
