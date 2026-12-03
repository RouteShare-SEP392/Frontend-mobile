import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useFocusEffect } from 'expo-router';
import { ReceiptText } from 'lucide-react-native';
import { WalletCoin, WalletMovementIcon } from './wallet-movement-icon';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';
import { colors } from '@/theme/colors';

const HISTORY = gql`
  query WalletHistory($kind: String!, $limit: Int!, $offset: Int!) {
    myWalletHistory(kind: $kind, limit: $limit, offset: $offset) {
      id
      kind
      amountVnd
      status
      createdAt
      reference
      feesVnd
    }
  }
`;
const filters = [
  ['ALL', 'Tất cả'],
  ['TOPUP', 'Nạp'],
  ['WITHDRAWAL', 'Rút'],
  ['FEE', 'Phí'],
] as const;
const kinds = {
  TOPUP: 'Nạp xu',
  WITHDRAWAL: 'Rút xu',
  FEE: 'Phí nền tảng',
};
const statuses: Record<string, string> = {
  CREDITED: 'Thành công',
  SUCCEEDED: 'Thành công',
  FAILED: 'Thất bại',
  QUEUED: 'Đang chờ',
  PROCESSING: 'Đang xử lý',
  PENDING_PAYMENT: 'Chờ thanh toán',
  RECONCILIATION: 'Đang đối soát',
  CREATING: 'Đang tạo',
  CHECKOUT_UNAVAILABLE: 'Chưa có link',
  CLOSED: 'Đã đóng',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Hết hạn',
};
type Entry = {
  id: string;
  kind: keyof typeof kinds;
  amountVnd: string;
  status: string;
  createdAt: string;
  reference: string | null;
  feesVnd: string | null;
};
const amount = (value: string) => value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function WalletHistory() {
  const [expanded, setExpanded] = useState(false);
  const [kind, setKind] = useState<(typeof filters)[number][0]>('ALL');
  const [page, setPage] = useState(0);
  const [selected, select] = useState<string>();
  const pageSize = expanded ? 15 : 5;
  const { data, loading, error, refetch } = useQuery<{ myWalletHistory: Entry[] }>(HISTORY, {
    variables: { kind, limit: pageSize + 1, offset: page * pageSize },
    fetchPolicy: 'no-cache',
  });
  useFocusEffect(
    useCallback(() => {
      void refetch().catch(() => {});
    }, [refetch]),
  );
  const entries = data?.myWalletHistory ?? [];
  return (
    <View className="gap-2">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="text-base font-semibold text-ink">Lịch sử giao dịch</Text>
        <Button
          variant="ghost"
          onPress={() => {
            setExpanded(!expanded);
            setKind('ALL');
            setPage(0);
            select(undefined);
          }}
        >
          {expanded ? 'Thu gọn' : 'Xem tất cả'}
        </Button>
      </View>
      {expanded && (
        <View className="flex-row flex-wrap gap-2">
          {filters.map(([value, label]) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected: kind === value }}
              onPress={() => {
                setKind(value);
                setPage(0);
                select(undefined);
              }}
              className={`min-h-11 justify-center rounded-xl border px-3 ${kind === value ? 'border-primary bg-primary-soft' : 'border-border bg-surface'}`}
            >
              <Text className="font-semibold text-primary">{label}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {error ? (
        <Text className="text-sm text-muted">Chưa tải được lịch sử giao dịch.</Text>
      ) : loading && !data ? (
        <Text className="text-muted">Đang tải giao dịch…</Text>
      ) : entries.length === 0 ? (
        <Text className="text-muted">Chưa có giao dịch.</Text>
      ) : null}
      {entries.slice(0, pageSize).map((entry, index) => {
        const [time, day] = formatVietnamDisplayTimestamp(entry.createdAt).split(', ');
        const previousDay = formatVietnamDisplayTimestamp(entries[index - 1]?.createdAt).split(
          ', ',
        )[1];
        const showDay = index === 0 || day !== previousDay;
        const label = kinds[entry.kind];
        const key = `${entry.kind}:${entry.id}`;
        const open = selected === key;
        const success = ['CREDITED', 'SUCCEEDED'].includes(entry.status);
        const closed = ['CANCELLED', 'EXPIRED', 'FAILED'].includes(entry.status);
        return (
          <View key={key} className="gap-1">
            {showDay && (
              <View className="mt-2 flex-row items-center gap-2">
                <View className="h-2 w-2 rounded-full bg-amber-500" />
                <Text className="text-sm font-semibold text-ink">{day}</Text>
              </View>
            )}
            <View className="ml-1 border-l border-border pl-3">
              <Pressable
                className={`gap-2 rounded-xl border bg-surface p-3 ${entry.kind === 'TOPUP' ? 'border-success' : entry.kind === 'WITHDRAWAL' ? 'border-danger' : 'border-border'}`}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                onPress={() => select(open ? undefined : key)}
              >
                <View className="flex-row flex-wrap items-center gap-2">
                  <View className="h-9 w-9 items-center justify-center">
                    {entry.kind === 'FEE' ? (
                      <ReceiptText size={20} color={colors.primary} />
                    ) : (
                      <WalletMovementIcon incoming={entry.kind === 'TOPUP'} size={26} />
                    )}
                  </View>
                  <View className="min-w-24 flex-1">
                    <Text className="font-semibold text-ink">{label}</Text>
                    <Text className="text-sm text-muted">{time}</Text>
                  </View>
                  <View className="items-end">
                    <View
                      className="flex-row items-center gap-1"
                      accessible
                      accessibilityLabel={`${success ? (entry.kind === 'TOPUP' ? 'Cộng ' : 'Trừ ') : ''}${amount(entry.amountVnd)} xu`}
                    >
                      <Text
                        className={`font-bold tabular-nums ${success ? (entry.kind === 'TOPUP' ? 'text-success' : 'text-danger') : 'text-ink'}`}
                      >
                        {success ? (entry.kind === 'TOPUP' ? '+' : '−') : ''}
                        {amount(entry.amountVnd)}
                      </Text>
                      <WalletCoin size={16} />
                    </View>
                    <Text
                      className={`rounded-lg px-2 py-0.5 text-xs font-medium ${closed ? 'bg-danger-soft text-danger-strong' : success ? 'bg-success-soft text-success' : 'bg-surface-muted text-muted'}`}
                    >
                      {statuses[entry.status] ?? entry.status}
                    </Text>
                  </View>
                </View>
                {open && (
                  <View className="gap-1 border-t border-border pt-2">
                    {entry.reference && (
                      <Text selectable className="text-sm text-muted">
                        Mã lệnh {entry.reference}
                      </Text>
                    )}
                    {entry.feesVnd !== null && (
                      <>
                        <Text className="text-sm text-muted">
                          Phí đã thu {amount(entry.feesVnd)} xu
                        </Text>
                        <Text className="text-sm text-ink">
                          Xu vào số dư{' '}
                          {amount((BigInt(entry.amountVnd) - BigInt(entry.feesVnd)).toString())} xu
                        </Text>
                      </>
                    )}
                  </View>
                )}
              </Pressable>
            </View>
          </View>
        );
      })}
      {expanded && (page > 0 || entries.length > pageSize) && (
        <View className="flex-row flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={page === 0 || loading}
            onPress={() => setPage(page - 1)}
          >
            Trang trước
          </Button>
          <Button
            variant="outline"
            disabled={entries.length <= pageSize || loading}
            onPress={() => setPage(page + 1)}
          >
            Trang sau
          </Button>
        </View>
      )}
    </View>
  );
}
