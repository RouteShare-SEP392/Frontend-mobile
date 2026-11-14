// SRS #44 Pick-up Check-in — enter passenger PIN or scan QR (5 wrong tries / 5 min).
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { ScanLine } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';
import { ProtoScreen } from '../../kit/layout';
import { Card, Segmented } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { PersonRow } from '../../kit/composites';
import { useGo } from '../../navigation';
import { colors } from '@/theme/colors';

export function PickupCheckinScreen() {
  const go = useGo();
  const [mode, setMode] = useState('Nhập mã');
  const [pin, setPin] = useState('');
  return (
    <ProtoScreen
      title="Xác nhận lên xe"
      footer={
        <Button
          disabled={mode === 'Nhập mã' && pin.length < 4}
          onPress={() => go('active-trip', 'replace')}
        >
          Xác nhận
        </Button>
      }
    >
      <Card>
        <PersonRow name="Võ Ngọc Anh" caption="Cầu Sài Gòn → Nhà thờ Đức Bà · 1 ghế" />
      </Card>
      <View className="mt-4">
        <Segmented options={['Nhập mã', 'Quét QR']} value={mode} onChange={setMode} />
      </View>
      {mode === 'Nhập mã' ? (
        <View className="items-center mt-8">
          <Text className="text-sm text-muted">Hỏi hành khách mã 4 số trên ứng dụng</Text>
          <TextInput
            value={pin}
            onChangeText={(text) => setPin(text.replace(/\D/g, '').slice(0, 4))}
            keyboardType="number-pad"
            maxLength={4}
            accessibilityLabel="Mã lên xe"
            placeholder="• • • •"
            placeholderTextColor={colors.textSubtle}
            className="text-5xl font-bold text-ink tracking-[16px] text-center mt-4 w-56 self-center border-b-2 border-primary pb-2"
          />
          <Text className="text-xs text-muted mt-3">Còn 5 lần thử</Text>
        </View>
      ) : (
        <View className="items-center mt-6">
          <View className="w-64 h-64 rounded-3xl bg-ink items-center justify-center">
            <Icon icon={ScanLine} size="3xl" tone="accent" />
          </View>
          <Text className="text-sm text-muted mt-3">Đưa mã QR của hành khách vào khung</Text>
        </View>
      )}
    </ProtoScreen>
  );
}
