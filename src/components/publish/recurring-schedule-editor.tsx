import React, { useRef, useState } from 'react';
import { randomUUID } from 'expo-crypto';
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
  const request = useRef<{
    fingerprint: string;
    input: {
      templateId: string;
      expectedVersion: number;
      clientRequestId: string;
      weekdays: number[];
      localTime: string;
    };
  } | null>(null);
  const busy = useRef(false);
  async function submit() {
    if (busy.current) return;
    if (!weekdays.length || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      setError('Chọn ít nhất một ngày và nhập giờ HH:mm hợp lệ.');
      return;
    }
    const fingerprint = JSON.stringify([template.id, template.version, [...weekdays].sort(), time]);
    if (request.current?.fingerprint !== fingerprint)
      request.current = {
        fingerprint,
        input: {
          templateId: template.id,
          expectedVersion: template.version,
          clientRequestId: randomUUID(),
          weekdays: [...weekdays],
          localTime: time,
        },
      };
    busy.current = true;
    setError('');
    try {
      await save({
        variables: {
          input: request.current.input,
        },
      });
      onClose();
    } catch {
      setError('Không lưu được. Lịch có thể đã thay đổi; tải lại để kiểm tra.');
    } finally {
      busy.current = false;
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
      <View className="flex-1 bg-ink/40 justify-end">
        <View className="bg-surface rounded-t-3xl p-6 pb-10 gap-4 border-t border-border">
          <Text className="text-xl font-bold text-ink">Chỉnh mẫu lịch</Text>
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
            className="border border-border p-3 rounded-xl text-ink bg-surface-muted"
          />
          {error && <Text className="text-danger">{error}</Text>}
          <Pressable
            disabled={loading}
            onPress={() => void submit()}
            className="bg-primary rounded-xl p-4 items-center"
          >
            <Text className="text-on-primary font-bold">
              {loading ? 'Đang lưu…' : 'Lưu mẫu lịch'}
            </Text>
          </Pressable>
          <Pressable disabled={loading} onPress={onClose} className="p-4 items-center">
            <Text className="text-ink font-semibold">Quay lại</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
