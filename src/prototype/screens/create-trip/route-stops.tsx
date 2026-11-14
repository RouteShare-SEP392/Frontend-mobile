// SRS #34 Route & Stops — endpoints, departure, intermediate stops, max detour (3.2.7).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Plus, X } from 'lucide-react-native';
import { Clock, MapPin } from '@/prototype/icon-styles/solid-icons';
import { IconButton } from '@/components/ui/icon-button';
import { Icon } from '@/components/ui/icon';
import { mapColors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Card, Chip, Divider, SectionTitle } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { StepProgress } from '../../kit/composites';
import { useGo } from '../../navigation';

export function RouteStopsScreen() {
  const go = useGo();
  const [confirmed, setConfirmed] = useState(false);
  const [detour, setDetour] = useState('2 km');
  const [stops, setStops] = useState(['Trạm dừng nghỉ Cầu Sài Gòn']);

  return (
    <ProtoScreen
      title="Lộ trình"
      footer={
        confirmed ? (
          <Button onPress={() => go('seats-pricing')}>Tiếp tục</Button>
        ) : (
          <Button variant="secondary" onPress={() => setConfirmed(true)}>
            Xác nhận tuyến đường
          </Button>
        )
      }
    >
      <StepProgress step={2} total={4} label="Lộ trình & giờ đi" />
      <View className="-mx-4 mb-4">
        <MapMock
          height={180}
          stops={stops.length}
          label={confirmed ? '18,6 km · 42 phút' : 'Đang tính tuyến...'}
        />
      </View>
      <Card className="py-1">
        <View className="flex-row items-center min-h-[52px]">
          <View
            className="w-3.5 h-3.5 rounded-full"
            style={{ backgroundColor: mapColors.pickup }}
          />
          <Text className="flex-1 ml-3 text-[15px] text-ink">Vincom Thủ Đức</Text>
        </View>
        <Divider />
        <View className="flex-row items-center min-h-[52px]">
          <Icon icon={MapPin} size="sm" tone="map-dropoff" filled />
          <Text className="flex-1 ml-3 text-[15px] text-ink">Chợ Bến Thành, Quận 1</Text>
        </View>
        <Divider />
        <View className="flex-row items-center min-h-[52px]">
          <Icon icon={Clock} size="sm" tone="muted" />
          <Text className="flex-1 ml-3 text-[15px] text-ink">Thứ 2, 16/11 · 07:05</Text>
          <Text className="text-sm font-semibold text-primary">Đổi</Text>
        </View>
      </Card>

      {confirmed ? (
        <>
          <SectionTitle title="Điểm dừng trung gian" />
          <Card className="py-1">
            {stops.map((stop, index) => (
              <View key={stop} className="flex-row items-center min-h-[52px]">
                <View
                  className="w-6 h-6 rounded-full items-center justify-center"
                  style={{ backgroundColor: mapColors.rest }}
                >
                  <Text className="text-xs font-bold text-on-primary">{index + 1}</Text>
                </View>
                <Text className="flex-1 ml-3 text-[15px] text-ink">{stop}</Text>
                <Text className="text-xs text-muted mr-2">07:30 · 5 phút</Text>
                <IconButton
                  icon={X}
                  accessibilityLabel="Xóa điểm dừng"
                  onPress={() => setStops(stops.filter((s) => s !== stop))}
                  tone="muted"
                />
              </View>
            ))}
            <Pressable
              onPress={() => setStops([...stops, `Điểm dừng ${stops.length + 1}`])}
              className="flex-row items-center min-h-[48px]"
            >
              <Icon icon={Plus} size="md" tone="primary" />
              <Text className="text-sm font-semibold text-primary ml-2">
                Thêm điểm dừng trong hành lang cho phép
              </Text>
            </Pressable>
          </Card>
          <SectionTitle title="Đi vòng tối đa để đón khách" />
          <View className="flex-row flex-wrap">
            {['0,5 km', '1 km', '2 km', '3 km'].map((option) => (
              <Chip
                key={option}
                label={option}
                selected={detour === option}
                onPress={() => setDetour(option)}
              />
            ))}
          </View>
        </>
      ) : (
        <Text className="text-xs text-muted mt-3">
          Xác nhận tuyến gốc trước khi thêm điểm dừng.
        </Text>
      )}
    </ProtoScreen>
  );
}
