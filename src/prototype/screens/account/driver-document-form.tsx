// B15 Driver Document Form ("Nộp ngay" / "Nộp lại") — info + front/back photos (3.2.5).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Camera } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Chip, Field } from '../../kit/primitives';
import { StepProgress } from '../../kit/composites';
import { useGo } from '../../navigation';

function PhotoSlot({ label }: { label: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Chụp ${label}`}
      className="flex-1 h-32 rounded-2xl border-2 border-dashed border-gray-300 items-center justify-center mx-1"
    >
      <Camera size={24} color={colors.textMuted} />
      <Text className="text-xs text-muted mt-1">{label}</Text>
    </Pressable>
  );
}

export function DriverDocumentFormScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Giấy phép lái xe"
      background="bg-white"
      footer={<Button label="Gửi duyệt" onPress={() => go('driver-registration', 'replace')} />}
    >
      <StepProgress step={2} total={3} label="Bằng lái" />
      <Field label="Số giấy phép" placeholder="Ví dụ: 790123456789" />
      <Text className="text-sm font-medium text-ink mb-2">Hạng bằng</Text>
      <View className="flex-row flex-wrap mb-2">
        {['A1', 'A', 'B', 'C1'].map((option) => (
          <Chip key={option} label={option} selected={option === 'B'} />
        ))}
      </View>
      <Field label="Ngày hết hạn" placeholder="dd/mm/yyyy" />
      <Text className="text-sm font-medium text-ink mb-2">Ảnh giấy phép</Text>
      <View className="flex-row -mx-1 mb-3">
        <PhotoSlot label="Mặt trước" />
        <PhotoSlot label="Mặt sau" />
      </View>
      <Text className="text-xs text-muted">
        Ảnh rõ nét, không lóa, đủ 4 góc. Khi giấy tờ hết hạn, bạn không thể đăng chuyến mới cho đến
        khi được duyệt lại.
      </Text>
    </ProtoScreen>
  );
}
