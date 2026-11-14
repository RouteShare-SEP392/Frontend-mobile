// SRS #40 Edit Trip — limits for trips with bookings; time change beyond ±X needs passenger confirmation (3.2.9).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Lock } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Card, Chip, Field, KeyValue, SectionTitle } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

const TIMES = ['06:55', '07:05', '07:15', '07:35'];

export function EditTripScreen() {
  const go = useGo();
  const [time, setTime] = useState('07:05');
  const shift = Math.abs(TIMES.indexOf(time) - 1) * 10 + (time === '07:35' ? 10 : 0);
  const needsConfirm = shift > 15;

  return (
    <ProtoScreen
      title="Chỉnh sửa chuyến"
      footer={
        <>
          <Button onPress={() => go('driver-trip-detail', 'replace')}>Lưu thay đổi</Button>
          <Button
            variant="outline"
            className="mt-2"
            onPress={() => go('driver-trip-detail', 'replace')}
          >
            Bỏ thay đổi
          </Button>
        </>
      }
    >
      <Card className="bg-neutral-50 border-neutral-50">
        <Text className="text-sm font-semibold text-ink mb-1">
          Không thể sửa khi chuyến đã có khách
        </Text>
        {['Phương tiện', 'Số ghế mời đi chung', 'Đơn giá chia sẻ', 'Điểm đã có khách đặt'].map(
          (item) => (
            <View key={item} className="flex-row items-center py-1">
              <Icon icon={Lock} size="xs" tone="muted" />
              <Text className="text-sm text-muted ml-2">{item}</Text>
            </View>
          ),
        )}
      </Card>

      <SectionTitle title="Giờ khởi hành" />
      <View className="flex-row flex-wrap">
        {TIMES.map((option) => (
          <Chip
            key={option}
            label={option}
            selected={time === option}
            onPress={() => setTime(option)}
          />
        ))}
      </View>
      <Card className={needsConfirm ? 'bg-warning-soft border-warning-soft' : ''}>
        <KeyValue label="Lệch so với giờ cũ" value={`${shift} phút`} />
        <Text className={`text-sm mt-1 ${needsConfirm ? 'text-warning-strong' : 'text-muted'}`}>
          {needsConfirm
            ? '2 hành khách phải xác nhận giờ mới trong 2 giờ. Ai không xác nhận sẽ bị hủy và tính là tài xế hủy.'
            : 'Hành khách chỉ nhận thông báo, không cần xác nhận.'}
        </Text>
      </Card>

      <SectionTitle title="Ghi chú" />
      <Field label="Ghi chú cho hành khách" multiline defaultValue="Xe không hút thuốc." />
    </ProtoScreen>
  );
}
