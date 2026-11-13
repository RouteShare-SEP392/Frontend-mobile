// SRS #50 Earnings History — shared-cost income per trip and settlements (UC-48).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, Chip, KeyValue, SectionTitle } from '../../kit/primitives';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

const WEEK = [
  { day: 'T2', value: 92 },
  { day: 'T3', value: 64 },
  { day: 'T4', value: 0 },
  { day: 'T5', value: 81 },
  { day: 'T6', value: 102 },
  { day: 'T7', value: 0 },
  { day: 'CN', value: 0 },
];
const ROWS = [
  { id: 'e1', date: 'T6 13/11 · 07:05', riders: 3, net: 91800, status: 'Đang giữ' },
  { id: 'e2', date: 'T5 12/11 · 07:05', riders: 2, net: 73800, status: 'Đã quyết toán' },
  { id: 'e3', date: 'T3 10/11 · 17:40', riders: 2, net: 57600, status: 'Đã quyết toán' },
];

export function EarningsScreen() {
  const go = useGo();
  const [range, setRange] = useState('Tuần này');
  const max = Math.max(...WEEK.map((d) => d.value));
  return (
    <ProtoScreen title="Thu nhập">
      <View className="flex-row">
        {['Tuần này', 'Tháng này', '3 tháng'].map((option) => (
          <Chip
            key={option}
            label={option}
            selected={range === option}
            onPress={() => setRange(option)}
          />
        ))}
      </View>
      <Card>
        <Text className="text-sm text-muted">Thực nhận (sau phí nền tảng)</Text>
        <Text className="text-3xl font-bold text-ink mt-1">{formatVnd(339300)}</Text>
        <View className="flex-row items-end h-28 mt-4">
          {WEEK.map((day) => (
            <View key={day.day} className="flex-1 items-center">
              <View
                className={`w-6 rounded-t-md ${day.value ? 'bg-primary' : 'bg-neutral-100'}`}
                style={{ height: day.value ? (day.value / max) * 88 : 4 }}
              />
              <Text className="text-[11px] text-muted mt-1">{day.day}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Card className="mt-3">
        <KeyValue label="Tổng chi phí chia sẻ" value={formatVnd(377000)} />
        <KeyValue label="Phí nền tảng 10%" value={`-${formatVnd(37700)}`} />
        <KeyValue label="Chưa thu từ khách" value={formatVnd(31000)} />
      </Card>
      <SectionTitle title="Theo chuyến" />
      {ROWS.map((row) => (
        <Pressable key={row.id} onPress={() => go('trip-summary')} className="mb-2">
          <Card className="flex-row items-center">
            <View className="flex-1">
              <Text className="text-[15px] font-semibold text-ink">{row.date}</Text>
              <Text className="text-xs text-muted">{row.riders} hành khách</Text>
            </View>
            <View className="items-end">
              <Text className="text-[15px] font-bold text-ink">{formatVnd(row.net)}</Text>
              <Badge label={row.status} tone={row.status === 'Đang giữ' ? 'warning' : 'success'} />
            </View>
          </Card>
        </Pressable>
      ))}
    </ProtoScreen>
  );
}
