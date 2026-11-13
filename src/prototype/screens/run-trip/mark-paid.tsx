// B27 Mark Paid ("Đã thanh toán") — driver confirms cash/transfer receipt (3.2.21 AF-2).
import React from 'react';
import { Text, View } from 'react-native';
import { ModalFrame } from '../../kit/layout';
import { KeyValue } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function MarkPaidModal() {
  const go = useGo();
  return (
    <ModalFrame title="Thu tiền Phạm Gia Huy">
      <View className="bg-neutral-50 rounded-xl p-3 mb-3">
        <KeyValue label="Số tiền cần thu" value={formatVnd(29183)} strong />
      </View>
      <Text className="text-sm text-muted mb-4">
        Bạn có thể xác nhận sau khi kết thúc chuyến. Chưa thu không có nghĩa hành khách có lỗi.
      </Text>
      <Button onPress={() => go('active-trip', 'replace')}>Đã thanh toán</Button>
      <Button variant="outline" className="mt-2" onPress={() => go('active-trip', 'replace')}>
        Chưa thu
      </Button>
    </ModalFrame>
  );
}
