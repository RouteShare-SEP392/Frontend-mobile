// B5 Save Recurring Route from Search — modal (3.2.4 AF-2, 3.2.13 AF-2).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { ModalFrame } from '../../kit/layout';
import { Chip, Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function SaveRouteModal() {
  const go = useGo();
  const [days, setDays] = useState<string[]>(['T2', 'T4', 'T6']);
  const toggle = (day: string) =>
    setDays(days.includes(day) ? days.filter((item) => item !== day) : [...days, day]);

  return (
    <ModalFrame title="Lưu vào Lịch cố định">
      <Text className="text-sm text-muted mb-4">Thủ Đức → Quận 1 · 07:00 – 07:45</Text>
      <Field label="Tên lịch trình" placeholder="Ví dụ: Đi học" />
      <Text className="text-sm font-medium text-ink mb-2">Lặp lại</Text>
      <View className="flex-row flex-wrap mb-2">
        {WEEKDAYS.map((day) => (
          <Chip key={day} label={day} selected={days.includes(day)} onPress={() => toggle(day)} />
        ))}
      </View>
      {days.length === 0 ? (
        <Text className="text-xs text-danger-strong mb-2">Thiếu ngày lặp lại</Text>
      ) : null}
      <Button disabled={days.length === 0} onPress={() => go('recurring-routes')}>
        Lưu lịch trình
      </Button>
    </ModalFrame>
  );
}
