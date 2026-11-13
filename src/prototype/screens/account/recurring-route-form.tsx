// B14 Recurring Route Form — name, origin, destination, weekdays, time window (3.2.4).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Button, Chip, Field } from '../../kit/primitives';
import { useGo } from '../../navigation';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function RecurringRouteFormScreen() {
  const go = useGo();
  const [days, setDays] = useState<string[]>(['T2', 'T3', 'T4', 'T5', 'T6']);
  const toggle = (day: string) =>
    setDays(days.includes(day) ? days.filter((d) => d !== day) : [...days, day]);
  return (
    <ProtoScreen
      title="Lịch trình"
      background="bg-white"
      footer={
        <Button
          label="Lưu lịch trình"
          disabled={days.length === 0}
          onPress={() => go('recurring-routes', 'replace')}
        />
      }
    >
      <Field label="Tên lịch trình" defaultValue="Đi học" />
      <Field label="Điểm đi" defaultValue="Ngã tư Thủ Đức" />
      <Field label="Điểm đến" defaultValue="ĐH FPT TP.HCM" />
      <Text className="text-sm font-medium text-ink mb-2">Ngày lặp lại</Text>
      <View className="flex-row flex-wrap mb-2">
        {WEEKDAYS.map((day) => (
          <Chip key={day} label={day} selected={days.includes(day)} onPress={() => toggle(day)} />
        ))}
      </View>
      {days.length === 0 ? (
        <Text className="text-xs text-red-600 mb-3">Thiếu ngày lặp lại</Text>
      ) : null}
      <View className="flex-row">
        <View className="flex-1 mr-2">
          <Field label="Từ" defaultValue="06:45" />
        </View>
        <View className="flex-1">
          <Field label="Đến" defaultValue="07:30" />
        </View>
      </View>
      <Button
        label="Xóa lịch trình"
        variant="ghost"
        onPress={() => go('recurring-routes', 'replace')}
      />
    </ProtoScreen>
  );
}
