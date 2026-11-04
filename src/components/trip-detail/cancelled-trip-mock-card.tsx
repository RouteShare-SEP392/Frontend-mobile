import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { TRUST_IMPACT_TEXT } from '@/lib/trip-cancellation';
import type { MockTripCancellation } from '@/stores/use-mock-trip-cancellations-store';

export function CancelledTripMockCard({
  cancellation,
  onUndo,
}: {
  cancellation: MockTripCancellation;
  onUndo: () => void;
}) {
  return (
    <View className="bg-white rounded-[20px] p-4 mb-3 border border-red-200">
      <Text className="text-lg font-bold text-red-700">Đã hủy chuyến (bản mô phỏng)</Text>
      <Text className="text-xs font-semibold text-amber-700 bg-amber-50 rounded-lg p-2 mt-3">
        Chuyến thật vẫn đang mở, khách vẫn đặt chỗ được và chưa nhận được thông báo nào.
      </Text>
      <Text className="text-ink mt-3">Lý do: {cancellation.reason}</Text>
      <Text className="text-ink mt-2">
        Ảnh hưởng: {cancellation.confirmedCount} đặt chỗ đã xác nhận, {cancellation.pendingCount}{' '}
        yêu cầu đang chờ.
      </Text>
      <Text className="text-ink mt-2">{TRUST_IMPACT_TEXT[cancellation.impact]}</Text>
      <Text className="text-muted mt-2">
        Khi có bản thật: khách được hoàn 100% số tiền đã trả (nếu có), nhận thông báo và gợi ý
        chuyến thay thế.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onUndo}
        className="min-h-11 items-center justify-center mt-2"
      >
        <Text className="text-brand-700 font-bold">Hoàn tác mô phỏng</Text>
      </Pressable>
    </View>
  );
}
