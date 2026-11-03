import React from 'react';
import { View } from 'react-native';
import { FareCard, FareLine } from './fare-card';
import { formatVnd } from '@/lib/cost-estimate';
import { driverIncome, formatDiscount } from '@/lib/fare-breakdown';
import type { FareBreakdown } from '@/types/fare-breakdown';

export function DriverIncomeCard({ breakdown }: { breakdown: FareBreakdown }) {
  const { totalFares, income } = driverIncome(breakdown);
  return (
    <FareCard title="Thu nhập chuyến">
      <FareLine label="Tổng chi phí của khách" value={formatVnd(totalFares)} />
      {breakdown.stopBonuses.map((bonus) => (
        <FareLine
          key={bonus.id}
          label="Thưởng điểm dừng (γS)"
          detail={`${bonus.stopLabel} · đã gồm trong tổng chi phí`}
          value={formatVnd(bonus.amount)}
        />
      ))}
      <FareLine label="Trần thu nhập" value={formatVnd(breakdown.incomeCap)} />
      <FareLine label="Phí nền tảng" value={formatDiscount(breakdown.platformFee)} />
      <View className="border-t border-gray-100 mt-1 pt-1">
        <FareLine label="Thu nhập" value={formatVnd(income)} strong />
      </View>
    </FareCard>
  );
}
