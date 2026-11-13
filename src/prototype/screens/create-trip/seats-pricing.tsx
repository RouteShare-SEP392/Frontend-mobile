// SRS #35 Seats & Pricing — rate within admin min/max for the time band, approval mode, luggage, notes.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Card, Chip, Field, ListRow, Radio, SectionTitle } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { StepProgress } from '../../kit/composites';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

const RATES = [2500, 3000, 3400, 3800, 4200];

export function SeatsPricingScreen() {
  const go = useGo();
  const [rate, setRate] = useState(3400);
  const [approval, setApproval] = useState<'manual' | 'auto'>('manual');

  return (
    <ProtoScreen
      title="Chi phí & duyệt khách"
      footer={<Button onPress={() => go('route-preview')}>Xem trước</Button>}
    >
      <StepProgress step={3} total={4} label="Đơn giá chia sẻ" />
      <Card>
        <Text className="text-sm text-muted">Đơn giá chia sẻ cho cả hành khách / km</Text>
        <Text className="text-3xl font-bold text-ink mt-1">{formatVnd(rate)}/km</Text>
        <Text className="text-xs text-muted mt-1">
          Khung giờ cao điểm sáng: cho phép 2.500 – 4.200 đ/km (do quản trị viên cấu hình)
        </Text>
        <View className="flex-row flex-wrap mt-3">
          {RATES.map((value) => (
            <Chip
              key={value}
              label={formatVnd(value)}
              selected={rate === value}
              onPress={() => setRate(value)}
            />
          ))}
        </View>
        <View className="bg-primary-soft rounded-xl p-3 mt-1">
          <Text className="text-sm text-primary-strong">
            Toàn tuyến 18,6 km: tối đa {formatVnd(Math.round(rate * 18.6))} chia cho hành khách thực
            tế trên từng chặng. Phí nền tảng 10% trừ vào phần bạn nhận.
          </Text>
        </View>
      </Card>

      <SectionTitle title="Duyệt yêu cầu đặt chỗ" />
      <Card className="py-1">
        <ListRow
          title="Tôi tự duyệt"
          subtitle="Xem hồ sơ và Trust Score trước khi nhận"
          onPress={() => setApproval('manual')}
          right={<Radio on={approval === 'manual'} />}
        />
        <ListRow
          title="Tự động nhận"
          subtitle="Nhận ngay yêu cầu đủ điều kiện"
          onPress={() => setApproval('auto')}
          right={<Radio on={approval === 'auto'} />}
        />
      </Card>
      <Text className="text-xs text-muted mt-2">Không thể đổi cách duyệt sau khi đăng chuyến.</Text>

      <SectionTitle title="Lưu ý cho hành khách" />
      <Field label="Hành lý cho phép" defaultValue="1 balo nhỏ / người" />
      <Field label="Ghi chú (không bắt buộc)" multiline placeholder="Ví dụ: xe không hút thuốc" />
      <Pressable className="h-2" />
    </ProtoScreen>
  );
}
