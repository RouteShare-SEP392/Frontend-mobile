// SRS #33 Create Trip — step 1: single/recurring mode, vehicle, seats (3.2.7).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Bike, CarFront, Minus, Plus } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Badge, Button, Card, Segmented, SectionTitle } from '../../kit/primitives';
import { StepProgress } from '../../kit/composites';
import { VEHICLES } from '../../mock/data';
import { useGo } from '../../navigation';

export function CreateTripScreen() {
  const go = useGo();
  const [mode, setMode] = useState('Một chuyến');
  const [vehicleId, setVehicleId] = useState(VEHICLES[0].id);
  const [seats, setSeats] = useState(3);
  const isBike = VEHICLES.find((v) => v.id === vehicleId)?.type.startsWith('Xe máy');
  const maxSeats = isBike ? 1 : 4;

  return (
    <ProtoScreen
      title="Đăng chuyến"
      footer={
        <Button
          label="Tiếp tục"
          onPress={() => go(mode === 'Định kỳ' ? 'repeat-schedule' : 'route-stops')}
        />
      }
    >
      <StepProgress step={1} total={4} label="Xe & số ghế" />
      <Segmented options={['Một chuyến', 'Định kỳ']} value={mode} onChange={setMode} />
      <Text className="text-xs text-muted mt-2">
        Điền sẵn từ lịch cố định “Đi học” · Thủ Đức → Quận 1, 06:45
      </Text>

      <SectionTitle title="Chọn phương tiện" />
      {VEHICLES.map((vehicle) => {
        const disabled = vehicle.status !== 'Đã duyệt';
        const selected = vehicle.id === vehicleId;
        const Icon = vehicle.type.startsWith('Xe máy') ? Bike : CarFront;
        return (
          <Pressable
            key={vehicle.id}
            disabled={disabled}
            onPress={() => {
              setVehicleId(vehicle.id);
              setSeats(1);
            }}
            className={`flex-row items-center bg-white rounded-2xl p-4 mb-2 border-2 ${
              selected ? 'border-brand-700' : 'border-gray-100'
            } ${disabled ? 'opacity-50' : ''}`}
          >
            <Icon size={24} color={colors.primary} />
            <View className="flex-1 ml-3">
              <Text className="text-[15px] font-semibold text-ink">{vehicle.name}</Text>
              <Text className="text-xs text-muted">
                {vehicle.type} · {vehicle.plate}
              </Text>
            </View>
            {disabled ? <Badge label={vehicle.status} tone="warning" /> : null}
          </Pressable>
        );
      })}

      <SectionTitle title="Số ghế mời đi chung" />
      <Card className="flex-row items-center justify-between">
        <View>
          <Text className="text-[15px] text-ink">Ghế trống</Text>
          <Text className="text-xs text-muted">Tối đa {maxSeats} ghế (sức chứa trừ tài xế)</Text>
        </View>
        <View className="flex-row items-center">
          <Pressable
            onPress={() => setSeats(Math.max(1, seats - 1))}
            accessibilityLabel="Giảm ghế"
            className="w-11 h-11 rounded-full bg-gray-100 items-center justify-center"
          >
            <Minus size={18} color={colors.text} />
          </Pressable>
          <Text className="text-xl font-bold text-ink mx-4">{seats}</Text>
          <Pressable
            onPress={() => setSeats(Math.min(maxSeats, seats + 1))}
            accessibilityLabel="Tăng ghế"
            className="w-11 h-11 rounded-full bg-gray-100 items-center justify-center"
          >
            <Plus size={18} color={colors.text} />
          </Pressable>
        </View>
      </Card>
    </ProtoScreen>
  );
}
