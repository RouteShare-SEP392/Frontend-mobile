/** Day-grouped transaction list shared by Wallet and Transaction History (Lightyear pattern). */
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

import { Badge } from '../../kit/primitives';
import { formatVnd, type MockTransaction } from '../../mock/data';

export function TransactionList({
  items,
  onPressItem,
}: {
  items: MockTransaction[];
  onPressItem?: (item: MockTransaction) => void;
}) {
  const groups = Array.from(new Set(items.map((item) => item.group)));
  return (
    <View>
      {groups.map((group) => (
        <View key={group}>
          <Text className="text-xs font-bold text-muted uppercase mt-4 mb-1">{group}</Text>
          {items
            .filter((item) => item.group === group)
            .map((item) => {
              const incoming = item.amount > 0;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => onPressItem?.(item)}
                  disabled={!onPressItem}
                  className="flex-row items-center py-3 min-h-[56px]"
                >
                  <View
                    className={`w-10 h-10 rounded-full items-center justify-center ${
                      incoming ? 'bg-success-soft' : 'bg-warning-soft'
                    }`}
                  >
                    {incoming ? (
                      <Icon icon={ArrowDownLeft} size="md" tone="success" />
                    ) : (
                      <Icon icon={ArrowUpRight} size="md" tone="warning" />
                    )}
                  </View>
                  <View className="flex-1 ml-3">
                    <Text className="text-[15px] text-ink" numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text className="text-xs text-muted">{item.date}</Text>
                  </View>
                  <View className="items-end ml-3">
                    <Text
                      className={`text-[15px] font-semibold ${incoming ? 'text-success' : 'text-ink'}`}
                    >
                      {incoming ? '+' : ''}
                      {formatVnd(item.amount)}
                    </Text>
                    {item.status === 'Thành công' ? null : (
                      <Badge
                        label={item.status}
                        tone={item.status === 'Thất bại' ? 'danger' : 'warning'}
                      />
                    )}
                  </View>
                </Pressable>
              );
            })}
        </View>
      ))}
    </View>
  );
}
