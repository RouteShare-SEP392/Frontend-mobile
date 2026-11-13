// B17 Withdraw — move available balance to a bank account (UC-22).
import React from 'react';
import { Text } from 'react-native';
import { Landmark } from 'lucide-react-native';
import { ProtoScreen } from '../../kit/layout';
import { Card, Field, KeyValue, ListRow, SectionTitle } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function WithdrawScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Rút tiền"
      footer={<Button onPress={() => go('transactions', 'replace')}>Xác nhận rút tiền</Button>}
    >
      <Card>
        <KeyValue label="Số dư khả dụng" value={formatVnd(450000)} strong />
        <KeyValue label="Đang giữ (chưa thể rút)" value={formatVnd(42000)} />
      </Card>
      <SectionTitle title="Tài khoản nhận" />
      <Card className="py-1">
        <ListRow
          icon={Landmark}
          title="Vietcombank"
          subtitle="**** 6789 · TRAN CONG TAM"
          onPress={() => undefined}
        />
      </Card>
      <SectionTitle title="Số tiền" />
      <Card>
        <Field
          label="Số tiền muốn rút"
          keyboardType="number-pad"
          placeholder="Tối thiểu 50.000 đ"
        />
        <Text className="text-xs text-muted">
          Thời gian xử lý 1–2 ngày làm việc. Miễn phí rút tiền.
        </Text>
      </Card>
    </ProtoScreen>
  );
}
