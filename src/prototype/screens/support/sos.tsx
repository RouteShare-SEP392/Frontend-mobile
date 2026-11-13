// SRS #31 Emergency (SOS) — hold 3 s to send live location, record audio, call 113 (3.2.27).
// Safety tools list adapted from Grab "Safety Center · Tools to keep you safe" on Mobbin;
// hold-to-activate circle kept from the SRS requirement.
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { Flag, Mic, Phone, Share2, ShieldAlert, Users } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Card, Divider, ListRow } from '../../kit/primitives';
import { useGo } from '../../navigation';

export function SosScreen() {
  const go = useGo();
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
    <ProtoScreen title="Trung tâm an toàn" background={activated ? 'bg-danger-soft' : 'bg-canvas'}>
      <Card className="items-center py-6">
        <Pressable
          onPressIn={start}
          onPressOut={cancel}
          accessibilityRole="button"
          accessibilityLabel="Giữ 3 giây để gửi SOS"
          className={`w-40 h-40 rounded-full items-center justify-center ${
            activated ? 'bg-danger-strong' : holding ? 'bg-danger/80' : 'bg-danger'
          }`}
          style={{ borderWidth: 12, borderColor: colors.dangerSoft }}
        >
          <Icon icon={ShieldAlert} size="2xl" tone="on-primary" />
          <Text className="text-xl font-bold text-on-primary mt-1">SOS</Text>
        </Pressable>
        <Text className="text-base font-bold text-ink mt-4 text-center">
          {activated
            ? 'Đã gửi cảnh báo khẩn cấp'
            : holding
              ? 'Tiếp tục giữ...'
              : 'Giữ nút 3 giây để gửi SOS'}
        </Text>
        <Text className="text-xs text-muted text-center mt-1 px-4">
          {activated
            ? 'Vị trí trực tiếp đã gửi tới 2 liên hệ khẩn cấp. Đang ghi âm 30 giây. Quản trị viên đã nhận cảnh báo.'
            : 'Thả tay trước 3 giây sẽ không gửi gì.'}
        </Text>
      </Card>

      <Text className="text-base font-bold text-ink mt-5 mb-2 px-1">Công cụ giữ an toàn</Text>
      <Card className="py-1">
        <ListRow
          icon={Mic}
          title="Ghi âm chuyến đi"
          subtitle="Lưu 30 giây âm thanh làm bằng chứng"
          onPress={() => undefined}
        />
        <Divider />
        <ListRow
          icon={Share2}
          title="Chia sẻ vị trí trực tiếp"
          subtitle="Gửi đường dẫn theo dõi cho người thân"
          onPress={() => undefined}
        />
        <Divider />
        <ListRow icon={Flag} title="Báo cáo sự cố" onPress={() => go('report-issue')} />
        <Divider />
        <ListRow
          icon={Users}
          title="Liên hệ khẩn cấp"
          subtitle="2 liên hệ"
          onPress={() => go('emergency-contacts')}
        />
        <Divider />
        <ListRow icon={Phone} title="Gọi Công an 113" danger onPress={() => undefined} />
        <Divider />
        <ListRow icon={Phone} title="Gọi Cấp cứu 115" danger onPress={() => undefined} />
      </Card>
    </ProtoScreen>
  );
}
