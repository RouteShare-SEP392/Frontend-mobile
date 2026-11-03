import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export function FareBreakdownLink({ tripId, bookingId }: { tripId: string; bookingId?: string }) {
  const router = useRouter();
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Chi tiết chi phí"
      className="min-h-11 rounded-xl bg-brand-50 p-3 items-center justify-center mb-3"
      onPress={() =>
        router.push({
          pathname: '/fare-breakdown',
          params: bookingId ? { tripId, bookingId } : { tripId },
        })
      }
    >
      <Text className="text-brand-700 font-bold">Chi tiết chi phí</Text>
    </TouchableOpacity>
  );
}
