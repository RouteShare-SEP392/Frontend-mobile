import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Button } from '@/components/ui/button';
import { FEE_KINDS, useDriverFeeWallet, useRequestFeeTopup } from '@/hooks/use-driver-fees';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { formatRecordedVnd } from '@/lib/cost-estimate';
import { formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';
import { PaymentCard, PaymentField } from '@/components/payment/payment-card';
import { Card } from '@/components/ui/primitives';

const vnd = (value: string) => formatRecordedVnd(Number(value));

export default function WalletDetailScreen() {
  const approved = useIsDriverApproved();
  return (
    <Screen scroll keyboardAvoiding header={<ScreenHeader title="Ví phí nền tảng" />}>
      {approved ? (
        <DriverWallet />
      ) : (
        <Text className="p-4 text-muted">Ví phí dành cho tài xế đã được duyệt.</Text>
      )}
    </Screen>
  );
}

function DriverWallet() {
  const [page, setPage] = useState(1);
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const q = useDriverFeeWallet(page);
  const [request, { loading: requesting }] = useRequestFeeTopup();
  const wallet = q.data?.myDriverFeeWallet;
  if (!wallet)
    return (
      <View className="p-4">
        <Text className="text-muted">
          {q.loading ? 'Đang tải ví phí…' : 'Chưa tải được ví phí.'}
        </Text>
        {q.error ? <Button onPress={() => void q.refetch().catch(() => {})}>Thử lại</Button> : null}
      </View>
    );
  const suggested = Number(wallet.suggestedTopup);
  const requested = amount || (suggested > 0 ? String(suggested) : '');
  const submit = async () => {
    setMessage('');
    try {
      await request({ variables: { amount: requested } });
      setAmount('');
      await q.refetch();
    } catch {
      setMessage('Chưa cập nhật được yêu cầu nạp. Thử tải lại ví trước khi gửi lại.');
    }
  };
  return (
    <View className="gap-3 p-4">
      <PaymentCard
        label="Số dư phí nền tảng"
        amount={vnd(wallet.balance)}
        status={wallet.effectiveAt && wallet.lowBalance ? 'Số dư thấp' : undefined}
        tone="warning"
        detail="Mục tiêu đầu tháng: 100.000 đ. Số dư được giữ sang tháng sau."
      />
      {wallet.effectiveAt && suggested > 0 ? (
        <Text className="text-ink">Nạp bù đề nghị: {vnd(wallet.suggestedTopup)}</Text>
      ) : null}
      {!wallet.effectiveAt ? (
        <Text className="text-muted">Chưa mở nạp số dư phí nền tảng.</Text>
      ) : wallet.pendingTopup ? (
        <>
          <PaymentCard
            label="Nạp phí vào RouteShare"
            amount={vnd(wallet.pendingTopup.amount)}
            status="Chờ đối soát"
            tone="warning"
          />
          {wallet.receivingAccount ? (
            <>
              <Card className="gap-2">
                <PaymentField label="Ngân hàng nhận phí" value={wallet.receivingAccount.bankName} />
                <PaymentField label="Số tài khoản" value={wallet.receivingAccount.accountNumber} />
                <PaymentField label="Chủ tài khoản" value={wallet.receivingAccount.accountHolder} />
                <PaymentField
                  label="Nội dung chuyển khoản"
                  value={wallet.pendingTopup.id.replace(/-/g, '').toUpperCase()}
                />
              </Card>
              <Text className="text-muted">
                Chuyển đúng số tiền và nội dung trên. Nếu đã chuyển, đừng chuyển lại. Số dư chỉ tăng
                sau khi đối soát.
              </Text>
            </>
          ) : (
            <Text className="text-muted">
              Chưa có hướng dẫn chuyển khoản. Liên hệ RouteShare trước khi chuyển.
            </Text>
          )}
        </>
      ) : !wallet.receivingAccount ? (
        <Text className="text-muted">Chưa cấu hình tài khoản nhận tiền nạp.</Text>
      ) : (
        <>
          <TextInput
            accessibilityLabel="Số tiền nạp"
            keyboardType="number-pad"
            value={amount}
            onChangeText={setAmount}
            placeholder={suggested > 0 ? String(suggested) : 'Nhập số tiền nạp'}
            className="min-h-12 rounded-lg border border-border px-3 text-ink"
          />
          <Button
            disabled={!/^[1-9]\d{0,11}$/.test(requested)}
            loading={requesting}
            onPress={() => void submit()}
          >
            Tạo yêu cầu nạp
          </Button>
        </>
      )}
      {message ? (
        <Text accessibilityRole="alert" className="text-danger">
          {message}
        </Text>
      ) : null}
      <Button
        variant="ghost"
        onPress={() => {
          setMessage('');
          void q.refetch().catch(() => setMessage('Chưa cập nhật được ví. Vui lòng thử lại.'));
        }}
      >
        {wallet.pendingTopup ? 'Cập nhật trạng thái' : 'Cập nhật số dư'}
      </Button>
      <Text className="font-semibold text-ink">Lịch sử giao dịch</Text>
      {wallet.entries.length === 0 ? (
        <Text className="text-muted">Không có giao dịch trên trang này.</Text>
      ) : null}
      {wallet.entries.map((entry) => (
        <View key={entry.id} className="gap-1 rounded-lg border border-border bg-surface p-3">
          <Text className="font-semibold text-ink">
            {FEE_KINDS[entry.kind]} · {vnd(entry.amount)}
          </Text>
          <Text className="text-muted">
            {formatVietnamDisplayTimestamp(entry.createdAt)}
            {entry.note ? ` · ${entry.note}` : ''}
          </Text>
        </View>
      ))}
      <View className="flex-row gap-2">
        <Button
          variant="secondary"
          disabled={page <= 1 || q.loading}
          onPress={() => setPage(page - 1)}
        >
          Trang trước
        </Button>
        <Button
          variant="secondary"
          disabled={wallet.entries.length < 30 || q.loading}
          onPress={() => setPage(page + 1)}
        >
          Trang sau
        </Button>
      </View>
    </View>
  );
}
