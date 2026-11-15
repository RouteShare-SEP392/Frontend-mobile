// SRS #14 Cancel Booking — reason + applicable cancellation policy (3.2.18).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { TriangleAlert } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Card, Field, ListRow, Radio, Segmented } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

const REASONS = [
  'Thay đổi kế hoạch',
  'Đã tìm được chuyến khác',
  'Tài xế yêu cầu hủy',
  'Lý do khác',
];

export function CancelBookingScreen() {
  const go = useGo();
  const [reason, setReason] = useState(REASONS[0]);
  const [timing, setTiming] = useState('Hủy miễn phí');
  const late = timing === 'Hủy trễ';

  return (
    <ProtoScreen
      title="Hủy đặt chỗ"
      footer={
        <Button variant="danger" onPress={() => go('my-bookings', 'replace')}>
          Xác nhận hủy
        </Button>
      }
    >
      <Text className="text-xs text-muted mb-2">Xem trường hợp (prototype):</Text>
      <Segmented options={['Hủy miễn phí', 'Hủy trễ']} value={timing} onChange={setTiming} />
      <Card
        className={`mt-4 ${late ? 'bg-warning-soft border-warning-soft' : 'bg-primary-soft border-primary-soft'}`}
      >
        <View className="flex-row">
          <Icon icon={TriangleAlert} size="md" tone={late ? 'warning' : 'primary'} />
          <View className="flex-1 ml-2">
            <Text className={`text-sm font-bold ${late ? 'text-warning-strong' : 'text-primary'}`}>
              {late ? 'Hủy trong vòng 2 giờ trước giờ đi' : 'Không mất phí'}
            </Text>
            <Text className="text-sm text-ink mt-1">
              {late
                ? `Phí hủy trễ 30% = ${formatVnd(12600)} trả cho tài xế. Trust Score của bạn sẽ bị trừ.`
                : 'Yêu cầu đang chờ duyệt hoặc còn hơn 2 giờ trước giờ khởi hành.'}
            </Text>
          </View>
        </View>
      </Card>
      <Text className="text-base font-bold text-ink mt-5 mb-2">Lý do hủy</Text>
      <Card>
        {REASONS.map((item) => (
          <ListRow
            key={item}
            title={item}
            onPress={() => setReason(item)}
            right={<Radio on={reason === item} />}
          />
        ))}
      </Card>
      {reason === 'Lý do khác' ? (
        <View className="mt-4">
          <Field label="Mô tả thêm" multiline placeholder="Nhập lý do của bạn" />
        </View>
      ) : null}
    </ProtoScreen>
  );
}
