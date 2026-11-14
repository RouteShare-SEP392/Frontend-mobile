// SRS #16 Boarding Code (PIN / QR) — one-time 4-digit code for the driver.
import React from 'react';
import { Text, View } from 'react-native';
import { QrCode } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Card } from '../../kit/primitives';
import { TRIPS } from '../../mock/data';

export function BoardingCodeScreen() {
  const trip = TRIPS[0];
  return (
    <ProtoScreen title="Mã lên xe" subtitle={`${trip.plate} · ${trip.driver}`}>
      <Card className="items-center py-8">
        <Text className="text-sm text-muted">Đưa mã này cho tài xế khi lên xe</Text>
        <View className="flex-row mt-5">
          {['0', '7', '2', '9'].map((digit, index) => (
            <View
              key={index}
              className="w-16 h-20 rounded-2xl bg-primary-soft items-center justify-center mx-1.5"
            >
              <Text className="text-4xl font-bold text-primary">{digit}</Text>
            </View>
          ))}
        </View>
        <View className="w-48 h-48 rounded-2xl border-2 border-dashed border-neutral-200 items-center justify-center mt-8">
          <Icon icon={QrCode} size="3xl" />
        </View>
        <Text className="text-xs text-muted mt-3">Mã chỉ dùng một lần cho đặt chỗ này</Text>
      </Card>
      <Text className="text-xs text-muted text-center mt-4 px-6">
        Không chia sẻ mã cho người khác. Tài xế chỉ được nhập sai tối đa 5 lần trong 5 phút.
      </Text>
    </ProtoScreen>
  );
}
