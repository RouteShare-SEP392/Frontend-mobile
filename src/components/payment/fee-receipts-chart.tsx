import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/primitives';
import { formatRecordedVnd } from '@/lib/cost-estimate';
import type { FeeBucket, FEE_PERIODS } from '@/hooks/use-driver-fees';

const series = [
  { key: 'cash', label: 'Tiền mặt', color: 'bg-primary' },
  { key: 'transfer', label: 'VietQR', color: 'bg-info' },
  { key: 'other', label: 'Chưa rõ', color: 'bg-neutral-500' },
] as const;
const total = (b: FeeBucket) => series.reduce((sum, item) => sum + Number(b[item.key]), 0);

export function FeeReceiptsChart({
  buckets,
  period,
}: {
  buckets: FeeBucket[];
  period: keyof typeof FEE_PERIODS;
}) {
  const [selected, setSelected] = useState<string>();
  const peak = Math.max(0, ...buckets.map(total));
  const point = buckets.find((b) => b.start === selected) ?? buckets.find((b) => total(b) === peak);
  const tick = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    ...(period === 'day'
      ? { hour: '2-digit', hourCycle: 'h23' }
      : period === 'quarter'
        ? { month: 'numeric' }
        : { day: '2-digit' }),
  });
  const label = (start: string) => tick.format(new Date(start));
  return (
    <Card className="gap-3">
      <Text className="text-base font-bold text-ink">Cước đã thu theo thời gian</Text>
      {!peak ? (
        <Text className="text-muted">Chưa ghi nhận tiền cước trong kỳ này.</Text>
      ) : (
        <>
          <Text className="text-sm text-muted">
            Thang cột: 0 – {formatRecordedVnd(peak)} · Vuốt để xem thêm
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator>
            <View className="flex-row gap-1">
              {buckets.map((b) => (
                <View key={b.start} className="w-14 items-center">
                  <View className="h-28 w-8 justify-end border-b border-border" accessible={false}>
                    <View
                      className="justify-end overflow-hidden rounded-t-md"
                      style={{ height: (110 * total(b)) / peak }}
                    >
                      {[...series].reverse().map((s) => (
                        <View
                          key={s.key}
                          className={s.color}
                          style={{ height: (110 * Number(b[s.key])) / peak }}
                        />
                      ))}
                    </View>
                  </View>
                  <Button
                    variant={b.start === point?.start ? 'secondary' : 'ghost'}
                    accessibilityLabel={`${label(b.start)}: ${formatRecordedVnd(total(b))}`}
                    onPress={() => setSelected(b.start)}
                  >
                    {label(b.start)}
                  </Button>
                </View>
              ))}
            </View>
          </ScrollView>
          {point ? (
            <View className="gap-2 rounded-xl bg-surface-muted p-3">
              <Text className="font-semibold text-ink">
                {period === 'day' ? 'Giờ' : period === 'quarter' ? 'Tháng' : 'Ngày'}{' '}
                {label(point.start)} · {formatRecordedVnd(total(point))}
              </Text>
              {series.map((s) => (
                <View key={s.key} className="flex-row items-center gap-2">
                  <View className={`h-2 w-2 rounded-full ${s.color}`} />
                  <Text className="flex-1 text-muted">{s.label}</Text>
                  <Text className="font-semibold text-ink">
                    {formatRecordedVnd(Number(point[s.key]))}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </>
      )}
    </Card>
  );
}
