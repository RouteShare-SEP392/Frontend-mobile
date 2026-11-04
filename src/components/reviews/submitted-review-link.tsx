import React from 'react';
import { Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
export function SubmittedReviewLink({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-11 justify-center"
      onPress={() => router.push({ pathname: '/my-reviews', params: { bookingId } })}
    >
      <Text className="text-brand-700 font-semibold">Xem đánh giá đã gửi →</Text>
    </Pressable>
  );
}
