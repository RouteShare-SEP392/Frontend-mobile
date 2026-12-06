import { Text, View } from 'react-native';
import { UberGlyph } from '@/components/ui/uber-glyph';

export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'MOMO' | 'ZALOPAY' | 'WALLET';

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  CASH: 'Tiền mặt',
  BANK_TRANSFER: 'Chuyển khoản',
  WALLET: 'Ví RouteShare',
  MOMO: 'MoMo',
  ZALOPAY: 'ZaloPay',
};

// eslint-disable-next-line routeshare/design-tokens
const MOMO_COLOR = '#A50064';
// eslint-disable-next-line routeshare/design-tokens
const ZALOPAY_COLOR = '#0068FF';

export function PaymentMethodIcon({ method }: { method: PaymentMethod }) {
  if (method === 'CASH') return <UberGlyph name="cash" size={24} tone="primary" />;
  if (method === 'BANK_TRANSFER' || method === 'WALLET')
    return <UberGlyph name="wallet" size={24} tone="primary" />;

  return (
    <View
      className="h-8 w-8 items-center justify-center rounded-lg"
      style={{ backgroundColor: method === 'MOMO' ? MOMO_COLOR : ZALOPAY_COLOR }}
    >
      <Text className="text-[10px] font-bold text-on-primary">
        {method === 'MOMO' ? 'MoMo' : 'Zalo'}
      </Text>
    </View>
  );
}
