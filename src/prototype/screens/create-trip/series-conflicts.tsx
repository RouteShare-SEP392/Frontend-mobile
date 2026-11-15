// B21 Recurring Series Conflicts / Stop Series — modal (3.2.8 AF-1, AF-2).
import React from 'react';
import { Text, View } from 'react-native';
import { TriangleAlert } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ModalFrame } from '../../kit/layout';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function SeriesConflictsModal() {
  const go = useGo();
  return (
    <ModalFrame title="Có ngày bị trùng">
      <View className="flex-row bg-danger-soft rounded-xl p-3 mb-4">
        <Icon icon={TriangleAlert} size="md" tone="danger" />
        <Text className="flex-1 text-sm text-danger-strong ml-2">
          T4 18/11 07:05 trùng với chuyến “Thủ Đức → Q7” bạn đã đăng lúc 06:50 cùng xe 51H‑123.45.
        </Text>
      </View>
      <Text className="text-sm text-muted mb-4">
        Giờ khởi hành không tự dời. Bạn có thể bỏ qua ngày trùng hoặc quay lại đổi giờ.
      </Text>
      <Button onPress={() => go('route-stops')}>Bỏ qua ngày trùng (tạo 4 chuyến)</Button>
      <Button variant="outline" className="mt-2" onPress={() => go('repeat-schedule')}>
        Đổi giờ khởi hành
      </Button>
      <Button variant="outline" className="mt-2" onPress={() => go('my-trips')}>
        Dừng chuỗi định kỳ
      </Button>
      <Text className="text-xs text-muted mt-2 text-center">
        Dừng chuỗi không ảnh hưởng các chuyến đã tạo.
      </Text>
    </ModalFrame>
  );
}
