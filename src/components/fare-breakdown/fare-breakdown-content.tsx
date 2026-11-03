import React from 'react';
import { Text, View } from 'react-native';
import { DriverIncomeCard } from './driver-income-card';
import { FareHistoryCard } from './fare-history-card';
import { FareSegmentsCard } from './fare-segments-card';
import { PassengerFareCard } from './passenger-fare-card';
import type { FareAccess } from '@/lib/fare-breakdown';
import type { FareBreakdown } from '@/types/fare-breakdown';

export function FareBreakdownContent({
  access,
  breakdown,
}: {
  access: FareAccess;
  breakdown: FareBreakdown;
}) {
  const isDriver = access.role === 'DRIVER';
  // A passenger only ever receives their own fare and price history.
  const ownFare = breakdown.passengers[0];
  const fares = isDriver ? breakdown.passengers : [ownFare];
  const changes = isDriver
    ? breakdown.history
    : breakdown.history.filter((change) => change.passengerId === ownFare.passengerId);
  return (
    <>
      <View className="bg-amber-50 rounded-2xl p-3 mb-3">
        <Text className="text-amber-800 text-xs leading-5">
          Số liệu minh họa, chưa phải chi phí thực của chuyến này.
        </Text>
      </View>
      {access.estimated && (
        <View className="bg-brand-50 rounded-2xl p-3 mb-3">
          <Text className="text-brand-700 font-bold">Ước tính</Text>
          <Text className="text-ink text-xs leading-5 mt-1">
            Chi phí có thể giảm khi có thêm khách ghép và không vượt mức tối đa.
          </Text>
        </View>
      )}
      <FareSegmentsCard segments={breakdown.segments} />
      {fares.map((fare) => (
        <PassengerFareCard
          key={fare.passengerId}
          title={isDriver ? fare.name : 'Chi phí của bạn'}
          fare={fare}
          ratePerKm={breakdown.ratePerKm}
          estimated={access.estimated}
        />
      ))}
      {isDriver && <DriverIncomeCard breakdown={breakdown} />}
      <FareHistoryCard
        changes={changes}
        passengerName={
          isDriver
            ? (id) => breakdown.passengers.find((p) => p.passengerId === id)?.name
            : undefined
        }
      />
    </>
  );
}
