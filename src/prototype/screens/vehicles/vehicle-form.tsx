// B28 Add / Edit Vehicle — details + registration photos; resubmit after rejection (3.2.6).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Camera } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Chip, Field } from '../../kit/primitives';
import { useGo } from '../../navigation';

const TYPES = ['Xe máy (2 bánh)', 'Ô tô 4-5 chỗ', 'Ô tô 7 chỗ'];

export function VehicleFormScreen() {
  const go = useGo();
  const [type, setType] = useState(TYPES[1]);
  return (
    <ProtoScreen
      title="Thêm phương tiện"
      background="bg-white"
      footer={<Button label="Gửi duyệt cà-vẹt" onPress={() => go('my-vehicles', 'replace')} />}
    >
      <Text className="text-sm font-medium text-ink mb-2">Loại xe</Text>
      <View className="flex-row flex-wrap mb-2">
        {TYPES.map((option) => (
          <Chip
            key={option}
            label={option}
            selected={type === option}
            onPress={() => setType(option)}
          />
        ))}
      </View>
      <Field label="Biển số" placeholder="51H-123.45" autoCapitalize="characters" />
      <Field label="Hãng & dòng xe" placeholder="Toyota Vios" />
      <Field label="Màu xe" placeholder="Trắng" />
      <Text className="text-sm font-medium text-ink mb-2">Ảnh cà-vẹt (giấy đăng ký xe)</Text>
      <View className="flex-row -mx-1 mb-3">
        {['Mặt trước', 'Mặt sau'].map((side) => (
          <Pressable
            key={side}
            accessibilityRole="button"
            accessibilityLabel={`Chụp ${side}`}
            className="flex-1 h-28 rounded-2xl border-2 border-dashed border-gray-300 items-center justify-center mx-1"
          >
            <Camera size={22} color={colors.textMuted} />
            <Text className="text-xs text-muted mt-1">{side}</Text>
          </Pressable>
        ))}
      </View>
      <Text className="text-xs text-muted">
        Sau khi gửi: “Phương tiện đã được gửi và đang chờ duyệt cà-vẹt.”
      </Text>
    </ProtoScreen>
  );
}
