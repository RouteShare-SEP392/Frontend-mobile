// B8 Early Exit ("Xuống sớm") — passenger consents to point, amount and booked-route obligation (3.2.26 AF-1).
import React from 'react';
import { Text, View } from 'react-native';
import { ModalFrame } from '../../kit/layout';
import { Field, KeyValue } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function EarlyExitModal() {
  const go = useGo();
  return (
    <ModalFrame title="Xuống sớm">
      <Text className="text-sm text-muted mb-3">
        Bạn sẽ xuống tại vị trí hiện tại. Tài xế cần xác nhận bạn đã xuống xe.
      </Text>
      <View className="bg-neutral-50 rounded-xl p-3 mb-4">
        <KeyValue label="Điểm xuống" value="Gần Cầu Sài Gòn" />
        <KeyValue label="Chi phí phải trả" value={formatVnd(42000)} strong />
        <Text className="text-xs text-muted mt-1">
          Xuống sớm vẫn tính đủ chi phí chặng đã đặt vì ghế của bạn được giữ cho cả chặng.
        </Text>
      </View>
      <Field label="Lý do (không bắt buộc)" placeholder="Ví dụ: đổi kế hoạch" />
      <Button onPress={() => go('review-invite')}>Đồng ý & gửi yêu cầu xuống</Button>
    </ModalFrame>
  );
}
