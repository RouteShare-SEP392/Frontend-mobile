import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { create } from 'qrcode';
import Svg, { Path, Rect } from 'react-native-svg';
import { Button } from '@/components/ui/button';
import { useDirectTransfer } from '@/hooks/use-direct-transfer';
import { formatRecordedVnd } from '@/lib/cost-estimate';
import { colors } from '@/theme/colors';

export function BookingTransferAction({
  bookingId,
  driver,
  pending,
  confirm,
}: {
  bookingId: string;
  driver: boolean;
  pending?: boolean;
  confirm?: () => Promise<unknown>;
}) {
  const { status, open, opening } = useDirectTransfer(bookingId, true);
  const [visible, setVisible] = useState<{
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
  const reference = availability?.reference;

  if (status.error && !visible)
    return (
      <Button variant="ghost" onPress={() => void status.refetch().catch(() => {})}>
        Thử kiểm tra lại chuyển khoản
      </Button>
    );
  if (driver)
    return reference ? (
      <Button
        variant="secondary"
        disabled={pending}
        onPress={() =>
          Alert.alert(
            'Xác nhận đã nhận chuyển khoản?',
            `Chỉ xác nhận khi đã thấy tiền vào tài khoản, đúng số tiền và nội dung ${reference}.`,
            [
              { text: 'Hủy', style: 'cancel' },
              { text: 'Đã nhận đủ', onPress: () => void confirm?.().catch(() => {}) },
            ],
          )
        }
      >
        Xác nhận đã nhận chuyển khoản
      </Button>
    ) : (
      <Button
        variant="ghost"
        disabled={pending || status.loading}
        onPress={() => void status.refetch().catch(() => {})}
      >
        Kiểm tra mã chuyển khoản của khách
      </Button>
    );

  return (
    <View className="mt-2 gap-2">
      {visible ? (
        <>
          <View className="items-center" accessible accessibilityLabel="Mã VietQR chuyển khoản">
            <Svg width={232} height={232} viewBox={`0 0 ${visible.size} ${visible.size}`}>
              <Rect width={visible.size} height={visible.size} fill={colors.white} />
              <Path d={visible.path} fill={colors.black} />
            </Svg>
          </View>
          <Text selectable className="text-ink">
            {visible.bankName} · {visible.accountNumber}
          </Text>
          <Text selectable className="text-ink">
            Chủ tài khoản: {visible.accountHolder}
          </Text>
          <Text selectable className="text-ink">
            Số tiền: {formatRecordedVnd(Number(visible.amount))}
          </Text>
          <Text selectable className="text-ink">
            Nội dung: {visible.reference}
          </Text>
          <Text className="text-muted">
            Kiểm tra người nhận trong app ngân hàng. Chỉ chuyển một lần và chờ tài xế xác nhận. Nếu
            thông tin không khớp, dùng Yêu cầu hỗ trợ.
          </Text>
          <Button variant="ghost" onPress={() => setVisible(undefined)}>
            Đóng mã QR
          </Button>
        </>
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
          Chuyển khoản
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
