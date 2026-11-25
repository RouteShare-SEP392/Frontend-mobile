import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { FEE_METRICS, FEE_PERIODS, useDriverFeeReport } from '@/hooks/use-driver-fees';
import { formatRecordedVnd } from '@/lib/cost-estimate';
import { formatVietnamDisplayDate } from '@/lib/trip-calendar';
import { PaymentCard } from '@/components/payment/payment-card';
import { FeeReceiptsChart } from '@/components/payment/fee-receipts-chart';
import { Card } from '@/components/ui/primitives';

export default function DriverFeeReportScreen() {
  const [period, setPeriod] = useState<keyof typeof FEE_PERIODS>('month');
  const [today, setToday] = useState(() => new Date().toISOString());
  const [date, setDate] = useState(today);
  const q = useDriverFeeReport(period, date);
  const report = q.data?.myDriverFeeReport;
  return (
    <Screen scroll header={<ScreenHeader title="Báo cáo thu chi" />}>
      <View className="gap-3 p-4">
        <View className="flex-row flex-wrap gap-2">
          {(Object.keys(FEE_PERIODS) as (keyof typeof FEE_PERIODS)[]).map((p) => (
            <Button
              key={p}
              variant={period === p ? 'primary' : 'secondary'}
              onPress={() => setPeriod(p)}
            >
              {FEE_PERIODS[p]}
            </Button>
          ))}
        </View>
        <View className="flex-row flex-wrap gap-2">
          <Button
            variant="secondary"
            disabled={!report || q.loading}
            onPress={() => report && setDate(new Date(Date.parse(report.start) - 1).toISOString())}
          >
            Kỳ trước
          </Button>
          <Button
            variant="secondary"
            disabled={!report || q.loading || Date.parse(report.end) > Date.parse(today)}
            onPress={() => report && setDate(report.end)}
          >
            Kỳ sau
          </Button>
          <Button
            variant="ghost"
            onPress={() => {
              const now = new Date().toISOString();
              setToday(now);
              setDate(now);
            }}
          >
            Kỳ hiện tại
          </Button>
        </View>
        {q.loading ? <Text className="text-muted">Đang tải báo cáo…</Text> : null}
        {q.error ? (
          <>
            <Text accessibilityRole="alert" className="text-danger">
              Chưa tải được báo cáo.
            </Text>
            <Button onPress={() => void q.refetch().catch(() => {})}>Thử lại</Button>
          </>
        ) : null}
        {report && !q.error && !q.loading ? (
          <>
            <Text className="font-semibold text-ink">
              {formatVietnamDisplayDate(report.start)} –{' '}
              {formatVietnamDisplayDate(new Date(new Date(report.end).getTime() - 1).toISOString())}
            </Text>
            <PaymentCard
              label={FEE_METRICS.net}
              amount={formatRecordedVnd(Number(report.net))}
              detail="Cước đã thu trừ phí nền tảng; không phải lợi nhuận."
            />
            <FeeReceiptsChart
              key={`${period}:${report.start}`}
              buckets={report.buckets}
              period={period}
            />
            <Card>
              {(Object.keys(FEE_METRICS) as (keyof typeof FEE_METRICS)[])
                .filter((k) => k !== 'net')
                .map((k) => (
                  <View
                    key={k}
                    className="flex-row justify-between gap-2 border-b border-border py-2"
                  >
                    <Text className="flex-1 text-ink">{FEE_METRICS[k]}</Text>
                    <Text className="font-semibold text-ink">
                      {formatRecordedVnd(Number(report[k]))}
                    </Text>
                  </View>
                ))}
            </Card>
            <Text className="text-muted">
              Cước chưa thu tính theo ngày trả khách; cước đã thu tính theo ngày xác nhận. Tiền nạp
              ví không phải doanh thu chuyến.
            </Text>
          </>
        ) : null}
      </View>
    </Screen>
  );
}
