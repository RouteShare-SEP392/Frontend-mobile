// SRS #25 Top Up — amount + VNPay/MoMo, then gateway result (UC-21).
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { CircleCheckBig } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Card, Chip, ListRow, Radio, SectionTitle } from '../../kit/primitives';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

const PRESETS = [50000, 100000, 200000, 500000];

export function TopUpScreen() {
  const go = useGo();
  const [amount, setAmount] = useState(200000);
  const [gateway, setGateway] = useState<'VNPay' | 'MoMo'>('MoMo');
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <ProtoScreen
        title="Kết quả nạp tiền"
        footer={<Button label="Về ví" onPress={() => go('wallet', 'replace')} />}
      >
        <View className="items-center py-12">
          <CircleCheckBig size={64} color={colors.primary} />
          <Text className="text-2xl font-bold text-ink mt-4">Nạp tiền thành công</Text>
          <Text className="text-3xl font-bold text-brand-700 mt-2">+{formatVnd(amount)}</Text>
          <Text className="text-sm text-muted mt-2">Qua {gateway} · Mã GD 8812736</Text>
        </View>
      </ProtoScreen>
    );
  }

  return (
    <ProtoScreen
      title="Nạp tiền"
      footer={<Button label={`Thanh toán qua ${gateway}`} onPress={() => setDone(true)} />}
    >
      <Card className="items-center py-6">
        <Text className="text-sm text-muted">Số tiền nạp</Text>
        <TextInput
          value={amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
          onChangeText={(text) => setAmount(Number(text.replace(/\D/g, '')) || 0)}
          keyboardType="number-pad"
          accessibilityLabel="Số tiền nạp"
          className="text-4xl font-bold text-ink mt-1 text-center min-w-[200px]"
        />
        <Text className="text-xs text-muted">Tối thiểu 10.000 đ</Text>
      </Card>
      <View className="flex-row flex-wrap mt-3">
        {PRESETS.map((preset) => (
          <Chip
            key={preset}
            label={formatVnd(preset)}
            selected={amount === preset}
            onPress={() => setAmount(preset)}
          />
        ))}
      </View>
      <SectionTitle title="Cổng thanh toán" />
      <Card className="py-1">
        {(['MoMo', 'VNPay'] as const).map((item) => (
          <ListRow
            key={item}
            title={item}
            subtitle={item === 'MoMo' ? 'Ví điện tử MoMo' : 'Thẻ ATM / QR ngân hàng'}
            onPress={() => setGateway(item)}
            right={<Radio on={gateway === item} />}
          />
        ))}
      </Card>
      <Text className="text-xs text-muted mt-3">
        Bạn sẽ được chuyển tới trang của {gateway} để nhập thông tin thanh toán. RouteShare không
        lưu thông tin thẻ.
      </Text>
    </ProtoScreen>
  );
}
