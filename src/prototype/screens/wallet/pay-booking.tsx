// B16 Pay for Booking — wallet hold, cash/transfer, or nothing to pay (UC-19, 3.2.21).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Banknote, Wallet } from 'lucide-react-native';
import { ProtoScreen } from '../../kit/layout';
import {
  Button,
  Card,
  KeyValue,
  ListRow,
  Radio,
  Segmented,
  SectionTitle,
} from '../../kit/primitives';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function PayBookingScreen() {
  const go = useGo();
  const [scenario, setScenario] = useState('Cần thanh toán');
  const [method, setMethod] = useState<'wallet' | 'cash'>('wallet');
  const zero = scenario === 'Không cần trả';

  return (
    <ProtoScreen
      title="Thanh toán chuyến đi"
      footer={
        zero ? (
          <Button label="Xong" onPress={() => go('booking-detail', 'replace')} />
        ) : (
          <Button
            label={
              method === 'wallet'
                ? `Thanh toán ${formatVnd(29183)}`
                : 'Tôi sẽ trả tiền mặt cho tài xế'
            }
            onPress={() => go('receipt-detail', 'replace')}
          />
        )
      }
    >
      <Segmented
        options={['Cần thanh toán', 'Không cần trả']}
        value={scenario}
        onChange={setScenario}
      />
      <Card className="items-center mt-4 py-6">
        <Text className="text-sm text-muted">Chi phí đã chốt</Text>
        <Text className="text-4xl font-bold text-ink mt-1">{formatVnd(zero ? 0 : 29183)}</Text>
        {zero ? (
          <Text className="text-sm font-semibold text-brand-700 mt-2">Không cần thanh toán</Text>
        ) : null}
      </Card>
      {zero ? null : (
        <>
          <SectionTitle title="Chọn cách thanh toán" />
          <Card className="py-1">
            <ListRow
              Icon={Wallet}
              title="Ví RouteShare"
              subtitle="Giữ tiền đến 24 giờ sau chuyến nếu không có khiếu nại"
              onPress={() => setMethod('wallet')}
              right={<Radio on={method === 'wallet'} />}
            />
            <ListRow
              Icon={Banknote}
              title="Tiền mặt / chuyển khoản"
              subtitle="Tài xế xác nhận “Đã thanh toán” sau khi nhận"
              onPress={() => setMethod('cash')}
              right={<Radio on={method === 'cash'} />}
            />
          </Card>
          <Card className="mt-3">
            <KeyValue label="Số dư ví" value={formatVnd(450000)} />
            <KeyValue label="Sau thanh toán" value={formatVnd(420817)} />
          </Card>
        </>
      )}
      <View className="h-2" />
    </ProtoScreen>
  );
}
