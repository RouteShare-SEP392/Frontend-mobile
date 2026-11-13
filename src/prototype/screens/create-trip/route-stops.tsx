// SRS #34 Route & Stops — endpoints, departure, intermediate stops, max detour (3.2.7).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Clock, MapPin, Plus, X } from 'lucide-react-native';
import { colors, mapColors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { MapMock } from '../../kit/map-mock';
import { Button, Card, Chip, Divider, SectionTitle } from '../../kit/primitives';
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
          <Button label="Tiếp tục" onPress={() => go('seats-pricing')} />
        ) : (
          <Button
            label="Xác nhận tuyến đường"
            variant="secondary"
            onPress={() => setConfirmed(true)}
          />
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
          <MapPin size={16} color={mapColors.dropoff} fill={mapColors.dropoff} />
          <Text className="flex-1 ml-3 text-[15px] text-ink">Chợ Bến Thành, Quận 1</Text>
        </View>
        <Divider />
        <View className="flex-row items-center min-h-[52px]">
          <Clock size={16} color={colors.textMuted} />
          <Text className="flex-1 ml-3 text-[15px] text-ink">Thứ 2, 16/11 · 07:05</Text>
          <Text className="text-sm font-semibold text-brand-700">Đổi</Text>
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
                  <Text className="text-xs font-bold text-white">{index + 1}</Text>
                </View>
                <Text className="flex-1 ml-3 text-[15px] text-ink">{stop}</Text>
                <Text className="text-xs text-muted mr-2">07:30 · 5 phút</Text>
                <Pressable
                  onPress={() => setStops(stops.filter((s) => s !== stop))}
                  accessibilityLabel="Xóa điểm dừng"
                  className="w-11 h-11 items-center justify-center"
                >
                  <X size={16} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
            <Pressable
              onPress={() => setStops([...stops, `Điểm dừng ${stops.length + 1}`])}
              className="flex-row items-center min-h-[48px]"
            >
              <Plus size={18} color={colors.primary} />
              <Text className="text-sm font-semibold text-brand-700 ml-2">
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
