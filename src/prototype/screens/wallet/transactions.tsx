// SRS #26 Transaction History — top-ups, trip payments, refunds, earnings.
import React, { useState } from 'react';
import { View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Card, Chip } from '../../kit/primitives';
import { TRANSACTIONS } from '../../mock/data';
import { useGo } from '../../navigation';
import { TransactionList } from './transaction-list';

const FILTERS = ['Tất cả', 'Tiền vào', 'Tiền ra'];

export function TransactionsScreen() {
  const go = useGo();
  const [filter, setFilter] = useState(FILTERS[0]);
  const items = TRANSACTIONS.filter((item) =>
    filter === 'Tiền vào' ? item.amount > 0 : filter === 'Tiền ra' ? item.amount < 0 : true,
  );
  return (
    <ProtoScreen title="Lịch sử giao dịch">
      <View className="flex-row">
        {FILTERS.map((option) => (
          <Chip
            key={option}
            label={option}
            selected={filter === option}
            onPress={() => setFilter(option)}
          />
        ))}
      </View>
      <Card className="py-0 mt-2">
        <TransactionList items={items} onPressItem={() => go('receipt-detail')} />
      </Card>
    </ProtoScreen>
  );
}
