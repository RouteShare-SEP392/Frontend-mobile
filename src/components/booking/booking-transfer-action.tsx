import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { create } from 'qrcode';
import Svg, { Path, Rect } from 'react-native-svg';
import { Button } from '@/components/ui/button';
import { useDirectTransfer } from '@/hooks/use-direct-transfer';
import { formatRecordedVnd } from '@/lib/cost-estimate';
import { colors } from '@/theme/colors';
import { PaymentCard, PaymentField } from '@/components/payment/payment-card';
import { BankLogo } from '@/components/payment/receiving-bank-picker';
import { Card } from '@/components/ui/primitives';

export function BookingTransferAction({
  bookingId,
  driver,
  pending,
  confirm,
  confirmCash,
  amount,
}: {
  bookingId: string;
  driver: boolean;
  pending?: boolean;
  confirm?: () => Promise<unknown>;
  confirmCash?: () => Promise<unknown>;
  amount?: number;
}) {
  const { status, open, opening } = useDirectTransfer(bookingId, true);
  const [visible, setVisible] = useState<{
    bankBin: string;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    reference: string;
    amount: string;
    path: string;
    size: number;
  }>();
  const [error, setError] = useState(false);
  const availability = status.data?.bookingTransferStatus;
  const [checkingReceipt, setCheckingReceipt] = useState(false);
  const receiptCheckInFlight = React.useRef(false);

  if (driver) {
    const label = `Xác nhận đã thu${amount == null ? '' : ` ${formatRecordedVnd(amount)}`}`;
    return (
      <Button
        fullWidth
        className="mt-3"
        loading={pending || checkingReceipt}
        onPress={async () => {
          if (pending || receiptCheckInFlight.current) return;
          receiptCheckInFlight.current = true;
          setCheckingReceipt(true);
          try {
            const { data } = await status.refetch();
            const reference = data?.bookingTransferStatus?.reference;
            const reminder = `Chỉ xác nhận khi đã nhận đủ${amount == null ? ' tiền' : ` ${formatRecordedVnd(amount)}`}.`;
            Alert.alert(
              'Xác nhận đã thu tiền?',
              reference
                ? `${reminder} Nếu chuyển khoản, kiểm tra tiền đã vào tài khoản và đúng nội dung ${reference}.`
                : reminder,
              [
                { text: 'Để sau', style: 'cancel' },
                ...(confirmCash
                  ? [
                      {
                        text: 'Đã nhận tiền mặt',
                        onPress: () => void confirmCash().catch(() => {}),
                      },
                    ]
                  : []),
                ...(reference && confirm
                  ? [
                      {
                        text: 'Đã nhận chuyển khoản',
                        onPress: () => void confirm().catch(() => {}),
                      },
                    ]
                  : []),
              ],
            );
          } catch {
            Alert.alert('Chưa thể kiểm tra phương thức thu tiền', 'Vui lòng thử lại.');
          } finally {
            receiptCheckInFlight.current = false;
            setCheckingReceipt(false);
          }
        }}
      >
        {label}
      </Button>
    );
  }
  if (status.error && !visible)
    return (
      <Button variant="ghost" onPress={() => void status.refetch().catch(() => {})}>
        Thử kiểm tra lại chuyển khoản
      </Button>
    );

  return (
    <View className="mt-2 gap-2">
      {visible ? (
        <Card className="gap-3">
          <PaymentCard
            label="Trả cước trực tiếp cho tài xế"
            amount={formatRecordedVnd(Number(visible.amount))}
            status="Chờ tài xế xác nhận"
            tone="warning"
          />
          <View className="items-center" accessible accessibilityLabel="Mã VietQR chuyển khoản">
            <Svg width={232} height={232} viewBox={`0 0 ${visible.size} ${visible.size}`}>
              <Rect width={visible.size} height={visible.size} fill={colors.white} />
              <Path d={visible.path} fill={colors.black} />
            </Svg>
          </View>
          <View className="flex-row items-center gap-3">
            <BankLogo bank={{ bin: visible.bankBin, name: visible.bankName }} />
            <View className="flex-1">
              <PaymentField label="Ngân hàng" value={visible.bankName} />
            </View>
          </View>
          <PaymentField label="Số tài khoản" value={visible.accountNumber} />
          <PaymentField label="Chủ tài khoản" value={visible.accountHolder} />
          <PaymentField label="Nội dung chuyển khoản" value={visible.reference} />
          <Text className="text-muted">
            Kiểm tra người nhận trong app ngân hàng. Chỉ chuyển một lần và chờ tài xế xác nhận. Nếu
            thông tin không khớp, dùng Yêu cầu hỗ trợ.
          </Text>
          <Button variant="ghost" onPress={() => setVisible(undefined)}>
            Đóng mã QR
          </Button>
        </Card>
      ) : availability?.available || error ? (
        <Button
          variant="secondary"
          loading={opening}
          onPress={async () => {
            setError(false);
            try {
              const { data } = await open();
              const transfer = data?.openBookingTransfer;
              if (!transfer) throw new Error();
              const { modules } = create(transfer.qrPayload, { errorCorrectionLevel: 'M' });
              const path: string[] = [];
              for (let y = 0; y < modules.size; y++) {
                for (let x = 0; x < modules.size; x++) {
                  if (modules.get(y, x)) path.push(`M${x + 4} ${y + 4}h1v1h-1z`);
                }
              }
              setVisible({ ...transfer, size: modules.size + 8, path: path.join('') });
            } catch {
              setError(true);
            }
          }}
        >
          Mở mã VietQR
        </Button>
      ) : null}
      {error && (
        <Text accessibilityRole="alert" className="text-danger">
          Chưa mở được mã QR. Thử lại hoặc trả bằng tiền mặt.
        </Text>
      )}
    </View>
  );
}
