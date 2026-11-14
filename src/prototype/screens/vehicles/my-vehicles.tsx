// SRS #49 My Vehicles — type, plate, approval status, active toggle (3.2.6).
import React, { useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { Bike, CarFront } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Badge, Card } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { VEHICLES } from '../../mock/data';
import { useGo } from '../../navigation';

export function MyVehiclesScreen() {
  const go = useGo();
  const [active, setActive] = useState<Record<string, boolean>>(
    Object.fromEntries(VEHICLES.map((v) => [v.id, v.active])),
  );
  return (
    <ProtoScreen
      title="Phương tiện của tôi"
      footer={<Button onPress={() => go('vehicle-form')}>Thêm phương tiện</Button>}
    >
      {VEHICLES.map((vehicle) => {
        const approved = vehicle.status === 'Đã duyệt';
        const glyph = vehicle.type.startsWith('Xe máy') ? Bike : CarFront;
        return (
          <Pressable key={vehicle.id} onPress={() => go('vehicle-form')} className="mb-3">
            <Card>
              <View className="flex-row items-center">
                <View className="w-12 h-12 rounded-xl bg-primary-soft items-center justify-center">
                  <Icon icon={glyph} size="lg" tone="primary" />
                </View>
                <View className="flex-1 ml-3">
                  <Text className="text-[15px] font-semibold text-ink">{vehicle.name}</Text>
                  <Text className="text-xs text-muted">
                    {vehicle.type} · {vehicle.plate}
                  </Text>
                </View>
                <Switch
                  value={active[vehicle.id]}
                  disabled={!approved}
                  onValueChange={(value) => setActive({ ...active, [vehicle.id]: value })}
                  trackColor={{ true: colors.primary, false: colors.borderStrong }}
                  accessibilityLabel="Kích hoạt xe"
                />
              </View>
              <View className="flex-row items-center mt-3">
                <Badge label={vehicle.status} tone={approved ? 'success' : 'warning'} />
                <Text className="text-xs text-muted ml-2">
                  {approved
                    ? active[vehicle.id]
                      ? 'Đang hoạt động'
                      : 'Tạm dừng'
                    : 'Chưa thể dùng để đăng chuyến'}
                </Text>
              </View>
            </Card>
          </Pressable>
        );
      })}
      <Text className="text-xs text-muted">Cần ít nhất 1 xe đã duyệt cà-vẹt để đăng chuyến.</Text>
    </ProtoScreen>
  );
}
