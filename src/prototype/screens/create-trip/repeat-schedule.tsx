// SRS #37 Repeat Schedule — weekdays; one nearest occurrence per weekday in a 7-day batch (3.2.8).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, Chip, SectionTitle } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { StepProgress } from '../../kit/composites';
import { useGo } from '../../navigation';

const WEEKDAYS = [
  { key: 'T2', date: '16/11' },
  { key: 'T3', date: '17/11' },
  { key: 'T4', date: '18/11' },
  { key: 'T5', date: '19/11' },
  { key: 'T6', date: '20/11' },
  { key: 'T7', date: '14/11' },
  { key: 'CN', date: '15/11' },
];
const CONFLICT = 'T4';

export function RepeatScheduleScreen() {
  const go = useGo();
  const [days, setDays] = useState<string[]>(['T2', 'T3', 'T4', 'T5', 'T6']);
  const toggle = (day: string) =>
    setDays(days.includes(day) ? days.filter((d) => d !== day) : [...days, day]);
  const hasConflict = days.includes(CONFLICT);

  return (
    <ProtoScreen
      title="Chuyến định kỳ"
      footer={
        <Button
          disabled={days.length === 0}
          onPress={() => go(hasConflict ? 'series-conflicts' : 'route-stops')}
        >
          {hasConflict ? 'Kiểm tra ngày trùng' : `Tiếp tục với ${days.length} chuyến`}
        </Button>
      }
    >
      <StepProgress step={1} total={4} label="Ngày lặp lại" />
      <Text className="text-sm font-medium text-ink mb-2">Lặp lại vào</Text>
      <View className="flex-row flex-wrap">
        {WEEKDAYS.map((day) => (
          <Chip
            key={day.key}
            label={day.key}
            selected={days.includes(day.key)}
            onPress={() => toggle(day.key)}
          />
        ))}
      </View>
      <SectionTitle title="Các chuyến sẽ tạo trong 7 ngày tới" />
      <Card className="py-1">
        {WEEKDAYS.filter((day) => days.includes(day.key)).map((day) => (
          <View key={day.key} className="flex-row items-center min-h-[48px]">
            <Text className="w-10 text-sm font-bold text-ink">{day.key}</Text>
            <Text className="flex-1 text-sm text-ink">{day.date} · 07:05</Text>
            {day.key === CONFLICT ? (
              <Badge label="Trùng chuyến khác" tone="danger" />
            ) : (
              <Badge label="Hợp lệ" tone="success" />
            )}
          </View>
        ))}
      </Card>
      <Text className="text-xs text-muted mt-3">
        Mỗi thứ chỉ chọn ngày gần nhất. Hôm nay chỉ được tính nếu còn đủ thời gian trước giờ đi. Đợt
        tuần sau cần bạn xác nhận lại, hệ thống không tự đăng.
      </Text>
    </ProtoScreen>
  );
}
