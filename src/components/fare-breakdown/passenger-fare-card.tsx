import React from 'react';
import { Text, View } from 'react-native';
import { FareCard, FareLine } from './fare-card';
import { formatVnd } from '@/lib/cost-estimate';
import { formatAdjustment, formatDiscount, formatFareKm } from '@/lib/fare-breakdown';
import type { PassengerFare } from '@/types/fare-breakdown';

export function PassengerFareCard({
  title,
  fare,
  ratePerKm,
  estimated,
}: {
  title: string;
  fare: PassengerFare;
  ratePerKm: number;
  estimated: boolean;
}) {
  return (
    <FareCard title={title}>
      <Text className="text-muted text-xs mb-1">Chặng {fare.segmentIds.join(', ')}</Text>
      <FareLine
        label="Giá gốc"
        detail={`${formatVnd(ratePerKm)}/km × ${formatFareKm(fare.distanceKm)}`}
        value={formatVnd(fare.baseAmount)}
      />
      <FareLine label="Giảm từ khách ghép mới (αS)" value={formatDiscount(fare.coRiderDiscount)} />
      <FareLine label="Giảm cho khách mới (βS)" value={formatDiscount(fare.newPassengerDiscount)} />
      <FareLine label="Làm tròn đến 1.000 đ" value={formatAdjustment(fare.roundingAdjustment)} />
      <View className="border-t border-gray-100 mt-1 pt-1">
        <FareLine
          label={estimated ? 'Ước tính' : 'Chi phí cuối'}
          value={formatVnd(fare.finalAmount)}
          strong
        />
        {estimated && <FareLine label="Trả tối đa" value={formatVnd(fare.maxAmount)} />}
      </View>
    </FareCard>
  );
}
