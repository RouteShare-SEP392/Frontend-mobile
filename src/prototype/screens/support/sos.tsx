// SRS #31 Emergency (SOS) — hold 3 s to send live location, record audio, call 113 (3.2.27).
// Visual reference: Flo hold-to-commit circle + Waymo "Get help" sheet.
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Phone, ShieldAlert } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Card, ListRow } from '../../kit/primitives';

export function SosScreen() {
  const [activated, setActivated] = useState(false);
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const start = () => {
    setHolding(true);
    timer.current = setTimeout(() => {
      setActivated(true);
      setHolding(false);
    }, 3000);
  };
  const cancel = () => {
    setHolding(false);
    if (timer.current) clearTimeout(timer.current);
  };

  return (
    <ProtoScreen title="Khẩn cấp" background={activated ? 'bg-red-50' : 'bg-white'}>
      <View className="items-center py-8">
        <Pressable
          onPressIn={start}
          onPressOut={cancel}
          accessibilityRole="button"
          accessibilityLabel="Giữ 3 giây để gửi SOS"
          className={`w-52 h-52 rounded-full items-center justify-center ${
            activated ? 'bg-red-600' : holding ? 'bg-red-400' : 'bg-red-500'
          }`}
          style={{ borderWidth: 14, borderColor: '#fecaca' }}
        >
          <ShieldAlert size={56} color={colors.white} />
          <Text className="text-2xl font-bold text-white mt-1">SOS</Text>
        </Pressable>
        <Text className="text-lg font-bold text-ink mt-6">
          {activated
            ? 'Đã gửi cảnh báo khẩn cấp'
            : holding
              ? 'Tiếp tục giữ...'
              : 'Giữ nút 3 giây để gửi SOS'}
        </Text>
        <Text className="text-sm text-muted text-center mt-1 px-6">
          {activated
            ? 'Vị trí trực tiếp đã gửi tới 2 liên hệ khẩn cấp. Đang ghi âm 30 giây. Quản trị viên đã nhận cảnh báo.'
            : 'Thả tay trước 3 giây sẽ không gửi gì.'}
        </Text>
      </View>
      <Card className="py-1">
        <ListRow Icon={Phone} title="Gọi 113 (Công an)" danger onPress={() => undefined} />
        <ListRow Icon={Phone} title="Gọi 115 (Cấp cứu)" danger onPress={() => undefined} />
        <ListRow Icon={Phone} title="Gọi Trần Văn Bình (Bố)" onPress={() => undefined} />
      </Card>
    </ProtoScreen>
  );
}
