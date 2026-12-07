import { gql, NetworkStatus } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  ReceiptText,
  RotateCcw,
} from 'lucide-react-native';
import { WalletCoin, WalletMovementIcon } from './wallet-movement-icon';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { formatVietnamDisplayDate, formatVietnamTimeHm, vietnamDayKey } from '@/lib/trip-calendar';
import { colors } from '@/theme/colors';

const HISTORY = gql`
  query WalletHistory($kind: String!, $limit: Int!, $offset: Int!, $bookingId: ID) {
    myWalletHistory(kind: $kind, limit: $limit, offset: $offset, bookingId: $bookingId) {
      id
      kind
      amountVnd
      availableDeltaVnd
      status
      createdAt
      transactionCode
      refundedAt
      reference
      feesVnd
      bookingId
      tripId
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
  TOPUP: 'Nạp tiền',
  WITHDRAWAL: 'Rút tiền',
  FEE: 'Phí nền tảng',
  BOOKING_HOLD: 'Tạm giữ tiền chuyến',
  BOOKING_RELEASE: 'Trả lại ví',
  BOOKING_PAYMENT: 'Thanh toán chuyến',
  BOOKING_INCOME: 'Thu nhập chuyến',
};
const emptyLabels = {
  ALL: 'Chưa có giao dịch ví',
  TOPUP: 'Chưa có lần nạp xu',
  WITHDRAWAL: 'Chưa có lần rút xu',
  FEE: 'Chưa có khoản phí nền tảng',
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
  CHECKOUT_UNAVAILABLE: 'Chờ thanh toán',
  CLOSED: 'Đã đóng',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Hết hạn',
};
type Entry = {
  id: string;
  kind: keyof typeof kinds;
  amountVnd: string;
  availableDeltaVnd: string | null;
  status: string;
  createdAt: string;
  transactionCode: string;
  refundedAt: string | null;
  reference: string | null;
  feesVnd: string | null;
  bookingId: string | null;
  tripId: string | null;
};
const amount = (value: string) => value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function WalletHistory({ bookingId: filterBookingId }: { bookingId?: string } = {}) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [filterHeight, setFilterHeight] = useState(0);
  const [reveal] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animation = Animated.timing(reveal, {
      toValue: expanded ? 1 : 0,
      duration: expanded ? 300 : 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [expanded, reveal]);
  const [kind, setKind] = useState<(typeof filters)[number][0]>('ALL');
  const [page, setPage] = useState(0);
  const [selected, select] = useState<string>();
  const pageSize = 5;
  const { data, loading, networkStatus, error, refetch } = useQuery<{
    myWalletHistory: Entry[];
  }>(HISTORY, {
    variables: {
      kind: filterBookingId ? 'FEE' : kind,
      limit: pageSize + 1,
      offset: page * pageSize,
      bookingId: filterBookingId,
    },
    fetchPolicy: 'no-cache',
    notifyOnNetworkStatusChange: true,
  });
  useFocusEffect(
    useCallback(() => {
      void refetch().catch(() => {});
    }, [refetch]),
  );
  const waiting = loading && (!data || networkStatus === NetworkStatus.setVariables);
  const entries = waiting ? [] : (data?.myWalletHistory ?? []);
  const today = vietnamDayKey();
  return (
    <View className="gap-2">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="text-base font-semibold text-ink">
          {filterBookingId ? 'Bút toán phí nền tảng' : 'Lịch sử giao dịch'}
        </Text>
        {!filterBookingId ? (
          <Button variant="ghost" onPress={() => setExpanded((open) => !open)}>
            {expanded ? 'Thu gọn' : 'Xem tất cả'}
          </Button>
        ) : null}
      </View>
      <Animated.View
        className="overflow-hidden"
        style={{ height: Animated.multiply(reveal, filterHeight), opacity: reveal }}
        pointerEvents={expanded ? 'auto' : 'none'}
        accessibilityElementsHidden={!expanded}
        importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
      >
        <View
          className="absolute inset-x-0 top-0 flex-row flex-wrap gap-2"
          onLayout={({ nativeEvent }) => setFilterHeight(nativeEvent.layout.height)}
        >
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
      </Animated.View>
      {waiting || entries.length === 0 ? (
        <View
          className="min-h-24 flex-row items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3"
          accessibilityLiveRegion="polite"
        >
          <View className="h-10 w-10 items-center justify-center">
            {waiting ? (
              <ActivityIndicator color={colors.primary} />
            ) : kind === 'TOPUP' || kind === 'WITHDRAWAL' ? (
              <WalletMovementIcon incoming={kind === 'TOPUP'} size={32} />
            ) : (
              <ReceiptText size={20} color={colors.primary} />
            )}
          </View>
          <Text className="min-w-0 flex-1 font-medium text-ink">
            {waiting
              ? 'Đang tải giao dịch…'
              : error
                ? 'Chưa tải được lịch sử giao dịch'
                : emptyLabels[filterBookingId ? 'FEE' : kind]}
          </Text>
        </View>
      ) : null}
      {entries.slice(0, pageSize).map((entry, index) => {
        const time = formatVietnamTimeHm(entry.createdAt);
        const dayKey = vietnamDayKey(entry.createdAt);
        const previous = entries[index - 1];
        const showDay = !previous || dayKey !== vietnamDayKey(previous.createdAt);
        const day = dayKey === today ? 'Hôm nay' : formatVietnamDisplayDate(entry.createdAt);
        const key = `${entry.kind}:${entry.id}`;
        const open = selected === key;
        const { tripId, bookingId } = entry;
        const success = ['CREDITED', 'SUCCEEDED'].includes(entry.status);
        const incoming = ['TOPUP', 'BOOKING_RELEASE', 'BOOKING_INCOME'].includes(entry.kind);
        const fromHold = entry.kind === 'BOOKING_PAYMENT';
        const delta = entry.availableDeltaVnd;
        const returned = fromHold && success && delta != null && BigInt(delta) > 0n;
        const label = returned
          ? 'Trả lại tiền tạm giữ'
          : fromHold
            ? 'Thanh toán từ khoản tạm giữ'
            : kinds[entry.kind];
        const headlineAmount = fromHold
          ? success && delta != null && delta !== '0'
            ? delta.replace(/^-/, '')
            : null
          : entry.amountVnd;
        const sign =
          !success || headlineAmount == null
            ? ''
            : delta == null
              ? incoming
                ? '+'
                : '−'
              : delta === '0'
                ? ''
                : delta.startsWith('-')
                  ? '−'
                  : '+';
        const MovementIcon =
          entry.kind === 'BOOKING_HOLD'
            ? LockKeyhole
            : returned || entry.kind === 'BOOKING_RELEASE'
              ? RotateCcw
              : ReceiptText;
        const closed = ['CANCELLED', 'EXPIRED', 'FAILED'].includes(entry.status);
        const statusLabel =
          entry.kind === 'WITHDRAWAL' && entry.status === 'FAILED'
            ? entry.refundedAt
              ? 'Đã hoàn xu'
              : 'Rút thất bại · Cần kiểm tra hoàn xu'
            : (statuses[entry.status] ?? entry.status);
        const pending = ['PENDING_PAYMENT', 'PROCESSING'].includes(entry.status);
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
                <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
                  <View className="min-w-24 max-w-full grow flex-row items-center gap-2">
                    <View className="h-9 w-9 shrink-0 items-center justify-center">
                      {entry.kind === 'FEE' ||
                      fromHold ||
                      entry.kind === 'BOOKING_HOLD' ||
                      entry.kind === 'BOOKING_RELEASE' ? (
                        <MovementIcon size={20} color={colors.primary} />
                      ) : (
                        <WalletMovementIcon incoming={incoming} size={26} />
                      )}
                    </View>
                    <View className="min-w-0 shrink">
                      <Text className="font-semibold text-ink">{label}</Text>
                      {fromHold && (
                        <Text className="text-sm text-muted">
                          Cước đã chốt {amount(entry.amountVnd)} xu
                        </Text>
                      )}
                      <Text className="text-sm text-muted">{time}</Text>
                    </View>
                  </View>
                  <View className="ml-auto max-w-full shrink-0 items-end gap-1">
                    {headlineAmount != null ? (
                      <View
                        className="max-w-full flex-row items-center gap-1"
                        accessible
                        accessibilityLabel={`${sign === '+' ? 'Cộng ' : sign === '−' ? 'Trừ ' : ''}${amount(headlineAmount)} xu`}
                      >
                        <Text
                          className={`shrink text-right font-bold tabular-nums ${sign === '+' ? 'text-success' : sign === '−' ? 'text-danger' : 'text-ink'}`}
                        >
                          {sign}
                          {amount(headlineAmount)}
                        </Text>
                        <View className="shrink-0">
                          <WalletCoin size={16} />
                        </View>
                      </View>
                    ) : fromHold && success ? (
                      <Text className="text-right text-sm text-muted">
                        {delta === '0'
                          ? 'Số dư khả dụng không đổi'
                          : 'Chưa có dữ liệu biến động số dư'}
                      </Text>
                    ) : null}
                    <View
                      className={`max-w-full rounded-lg px-2 py-1 ${closed ? 'bg-danger-soft' : success ? 'bg-success-soft' : pending ? 'bg-warning-soft' : 'bg-surface-muted'}`}
                    >
                      <Text
                        className={`text-right text-xs font-medium ${closed ? 'text-danger-strong' : success ? 'text-success' : pending ? 'text-warning-strong' : 'text-muted'}`}
                      >
                        {statusLabel}
                      </Text>
                    </View>
                  </View>
                </View>
                {open && (
                  <View className="gap-1 border-t border-border pt-2">
                    {fromHold && (
                      <View className="gap-1">
                        <View className="flex-row flex-wrap items-center justify-between gap-1">
                          <Text className="min-w-40 flex-1 text-sm text-ink">
                            Dùng từ khoản tạm giữ
                          </Text>
                          <View className="ml-auto flex-row items-center gap-1">
                            <Text className="font-semibold text-ink">
                              {amount(entry.amountVnd)}
                            </Text>
                            <WalletCoin size={16} />
                          </View>
                        </View>
                        {returned && delta != null && (
                          <View className="flex-row flex-wrap items-center justify-between gap-1">
                            <Text className="min-w-24 flex-1 text-sm text-ink">Trả lại ví</Text>
                            <View className="ml-auto flex-row items-center gap-1">
                              <Text className="font-semibold text-success">+{amount(delta)}</Text>
                              <WalletCoin size={16} />
                            </View>
                          </View>
                        )}
                      </View>
                    )}
                    <Text selectable className="text-sm text-ink">
                      Mã giao dịch RouteShare: {entry.transactionCode}
                    </Text>
                    <Text className="text-sm text-muted">
                      Ngày giờ giao dịch: {time}, {formatVietnamDisplayDate(entry.createdAt)}
                    </Text>
                    {entry.refundedAt && (
                      <Text className="text-sm text-muted">
                        Hoàn xu lúc: {formatVietnamTimeHm(entry.refundedAt)},{' '}
                        {formatVietnamDisplayDate(entry.refundedAt)}
                      </Text>
                    )}
                    {entry.kind !== 'FEE' && (
                      <Text className="text-sm text-muted">
                        Tra mã này tại Admin → Giao dịch ví & Đối soát.
                      </Text>
                    )}
                    {entry.reference && (
                      <Text selectable className="text-sm text-muted">
                        {entry.kind === 'TOPUP' ? 'Mã đơn payOS' : 'Tham chiếu lệnh rút payOS'}:{' '}
                        {entry.reference}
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
              {open && tripId && bookingId && !filterBookingId ? (
                <Button
                  variant="ghost"
                  onPress={() =>
                    router.push(
                      entry.kind === 'FEE' || entry.kind === 'BOOKING_INCOME'
                        ? { pathname: '/published-trip-detail', params: { id: tripId, bookingId } }
                        : { pathname: '/booking/[id]', params: { id: bookingId } },
                    )
                  }
                >
                  Xem chi tiết đặt chỗ
                </Button>
              ) : null}
            </View>
          </View>
        );
      })}
      {(page > 0 || entries.length > pageSize) && (
        <View className="flex-row flex-wrap justify-end gap-2">
          <IconButton
            icon={ChevronLeft}
            accessibilityLabel="Trang trước"
            variant="outline"
            disabled={page === 0 || loading}
            onPress={() => setPage(page - 1)}
          />
          <IconButton
            icon={ChevronRight}
            accessibilityLabel="Trang sau"
            variant="outline"
            disabled={entries.length <= pageSize || loading}
            onPress={() => setPage(page + 1)}
          />
        </View>
      )}
    </View>
  );
}
