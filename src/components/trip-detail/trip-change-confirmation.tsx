import React, { useState } from 'react';
import { Modal, View, Text, Pressable, TextInput, ScrollView } from 'react-native';
import type { useDriverTripChange } from '@/hooks/use-driver-trip-change';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
export function TripChangeConfirmation({ flow }: { flow: ReturnType<typeof useDriverTripChange> }) {
  const [explanation, setExplanation] = useState('');
  const preview = flow.preview;
  return (
    <Modal visible={!!preview} transparent animationType="slide" onRequestClose={flow.dismiss}>
      <View className="flex-1 justify-end bg-black/40">
        <ScrollView
          contentContainerStyle={{ padding: 24, gap: 14 }}
          className="bg-white rounded-t-3xl max-h-[80%]"
        >
          <Text className="text-xl font-bold">
            {preview?.requiresReplacement ? 'Tạo chuyến thay thế?' : 'Xác nhận đổi giờ'}
          </Text>
          {preview && (
            <>
              <Text>Giờ cũ: {formatVietnamTimestamp(preview.previousDepartureTime)}</Text>
              <Text className="font-bold text-brand-700">
                Giờ mới: {formatVietnamTimestamp(preview.proposedDepartureTime)}
              </Text>
              <Text className="text-muted">
                Giờ đăng gốc: {formatVietnamTimestamp(preview.originalDepartureTime)} · Ngưỡng giữ
                booking: {preview.toleranceMinutes} phút.
              </Text>
              <Text>
                {preview.pendingCount} yêu cầu chờ · {preview.confirmedCount} đặt chỗ đã xác nhận
              </Text>
              <Text className={preview.requiresReplacement ? 'text-amber-800' : 'text-muted'}>
                {preview.requiresReplacement
                  ? 'Chuyến cũ và tất cả đặt chỗ hiện tại sẽ bị hủy. Khách được thông báo để xem và đặt lại chuyến mới.'
                  : 'Giữ các đặt chỗ; giờ hẹn đón/trả thay đổi cùng khoảng thời gian. Khách sẽ được thông báo.'}
              </Text>
            </>
          )}
          <TextInput
            editable={!flow.loading}
            accessibilityLabel="Giải thích thêm"
            placeholder="Giải thích thêm cho khách (tùy chọn)"
            multiline
            maxLength={200}
            value={explanation}
            onChangeText={setExplanation}
            className="border border-gray-200 rounded-xl p-3 min-h-20"
          />
          {flow.error && <Text className="text-red-600">{flow.error}</Text>}
          <Pressable
            accessibilityRole="button"
            disabled={flow.loading}
            onPress={() => void flow.confirm(explanation.trim() || undefined)}
            className="bg-brand-700 rounded-xl p-4 items-center"
          >
            <Text className="text-white font-bold">
              {flow.loading ? 'Đang cập nhật…' : 'Xác nhận thay đổi'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={flow.loading}
            onPress={flow.dismiss}
            className="p-4 items-center"
          >
            <Text>Quay lại kiểm tra</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}
