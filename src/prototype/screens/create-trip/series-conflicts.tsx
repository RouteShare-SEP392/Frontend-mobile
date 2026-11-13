// B21 Recurring Series Conflicts / Stop Series — modal (3.2.8 AF-1, AF-2).
import React from 'react';
import { Text, View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ModalFrame } from '../../kit/layout';
import { Button } from '../../kit/primitives';
import { useGo } from '../../navigation';

export function SeriesConflictsModal() {
  const go = useGo();
  return (
    <ModalFrame title="Có ngày bị trùng">
      <View className="flex-row bg-red-50 rounded-xl p-3 mb-4">
        <TriangleAlert size={18} color={colors.danger} />
        <Text className="flex-1 text-sm text-red-600 ml-2">
          T4 18/11 07:05 trùng với chuyến “Thủ Đức → Q7” bạn đã đăng lúc 06:50 cùng xe 51H-123.45.
        </Text>
      </View>
      <Text className="text-sm text-muted mb-4">
        Giờ khởi hành không tự dời. Bạn có thể bỏ qua ngày trùng hoặc quay lại đổi giờ.
      </Text>
      <Button label="Bỏ qua ngày trùng (tạo 4 chuyến)" onPress={() => go('route-stops')} />
      <Button
        label="Đổi giờ khởi hành"
        variant="ghost"
        className="mt-2"
        onPress={() => go('repeat-schedule')}
      />
      <Button
        label="Dừng chuỗi định kỳ"
        variant="ghost"
        className="mt-2"
        onPress={() => go('my-trips')}
      />
      <Text className="text-xs text-muted mt-2 text-center">
        Dừng chuỗi không ảnh hưởng các chuyến đã tạo.
      </Text>
    </ModalFrame>
  );
}
