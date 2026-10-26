import React, { useEffect } from 'react';
import { Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { BOOKING_REVIEW_STATE } from '@/graphql/queries/review.queries';
import type { ReviewOpportunity } from '@/types/review';
export function PassengerJourneyExit({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const q = useQuery<{ bookingReviewState: ReviewOpportunity }>(BOOKING_REVIEW_STATE, {
    variables: { bookingId },
    fetchPolicy: 'no-cache',
  });
  const finished =
    q.data?.bookingReviewState.canReview || q.data?.bookingReviewState.alreadyReviewed;
  useEffect(() => {
    if (finished) router.replace({ pathname: '/booking/[id]', params: { id: bookingId } });
  }, [finished, router, bookingId]);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.replace({ pathname: '/booking/[id]', params: { id: bookingId } })}
      className="min-h-11 items-center justify-center mt-3"
    >
      <Text className="text-brand-700 font-semibold">Xem chi tiết đặt chỗ</Text>
    </Pressable>
  );
}
