import React, { useState } from 'react';
import { Modal, View, Text, TextInput, Pressable } from 'react-native';
import { useMutation } from '@apollo/client/react';
import { RecurringWeekdays } from './recurring-weekdays';
import {
  UPDATE_RECURRING_SCHEDULE,
  RECURRING_TEMPLATES,
  type RecurringTemplate,
} from '@/graphql/recurring/recurring-trips';
export function RecurringScheduleEditor({
  template,
  onClose,
}: {
  template: RecurringTemplate;
  onClose: () => void;
}) {
  const [weekdays, setWeekdays] = useState(template.weekdays),
    [time, setTime] = useState(template.localTime),
    [error, setError] = useState('');
  const [save, { loading }] = useMutation(UPDATE_RECURRING_SCHEDULE, {
    refetchQueries: [RECURRING_TEMPLATES],
    awaitRefetchQueries: true,
  });
  async function submit() {
    if (!weekdays.length || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      setError('Chọn ít nhất một ngày và nhập giờ HH:mm hợp lệ.');
      return;
    }
    try {
      await save({
        variables: {
          input: {
            templateId: template.id,
            expectedVersion: template.version,
            weekdays,
            localTime: time,
          },
        },
      });
      onClose();
    } catch {
      setError('Không lưu được. Lịch có thể đã thay đổi; tải lại để kiểm tra.');
    }
  }
  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={() => {
        if (!loading) onClose();
      }}
    >
      <View className="flex-1 bg-black/40 justify-end">
        <View className="bg-white rounded-t-3xl p-6 pb-10 gap-4">
          <Text className="text-xl font-bold">Chỉnh mẫu lịch</Text>
          <Text className="text-muted">
            Chỉ áp dụng cho các ngày chưa đăng. Chuyến đã đăng và booking giữ nguyên.
          </Text>
          <RecurringWeekdays value={weekdays} onChange={setWeekdays} disabled={loading} />
          <TextInput
            accessibilityLabel="Giờ lặp lại"
            editable={!loading}
            value={time}
            onChangeText={setTime}
            placeholder="HH:mm"
            className="border border-gray-200 p-3 rounded-xl"
          />
          {error && <Text className="text-red-600">{error}</Text>}
          <Pressable
            disabled={loading}
            onPress={() => void submit()}
            className="bg-brand-700 rounded-xl p-4 items-center"
          >
            <Text className="text-white font-bold">{loading ? 'Đang lưu…' : 'Lưu mẫu lịch'}</Text>
          </Pressable>
          <Pressable disabled={loading} onPress={onClose} className="p-4 items-center">
            <Text>Quay lại</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
