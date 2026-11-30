import React, { type ReactNode } from 'react';
import { View } from 'react-native';
import { RecurringBadge, TripRoleLabel } from '@/components/ui/primitives';

export function TripHistoryHeading({
  isDriver,
  recurring,
  outcome,
}: {
  isDriver: boolean;
  recurring: boolean;
  outcome: ReactNode;
}) {
  return (
    <View className="flex-row flex-wrap items-center justify-between gap-2">
      <View className="flex-row flex-wrap items-center gap-1.5">
        <TripRoleLabel isDriver={isDriver} compact />
        {recurring && <RecurringBadge />}
      </View>
      {outcome && <View className="ml-auto max-w-full shrink-0 items-end">{outcome}</View>}
    </View>
  );
}
