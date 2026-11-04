import { useAuth } from '@/context/auth.context';
import { ReviewInvitationHost, markReviewShown } from './review-invitation-host';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { ACK_REVIEW_INVITATION, BOOKING_REVIEW_STATE } from '@/graphql/queries/review.queries';
import { REVIEW_UNAVAILABLE_TEXT } from '@/lib/review-rules';
import type { ReviewOpportunity } from '@/types/review';
import { PassengerReviewModal } from './passenger-review-modal';
export function BookingReviewAction({
  bookingId,
  autoInvite = true,
}: {
  bookingId: string;
  autoInvite?: boolean;
}) {
  const { user } = useAuth();
  const client = useApolloClient();
  const q = useQuery<{ bookingReviewState: ReviewOpportunity }>(BOOKING_REVIEW_STATE, {
    variables: { bookingId },
    fetchPolicy: 'no-cache',
  });
  const [open, setOpen] = useState(false),
    opportunity = q.data?.bookingReviewState;
  if (!opportunity || opportunity.role !== 'PASSENGER') return null;
  return (
    <View className="mt-3">
      <ReviewInvitationHost
        enabled={autoInvite && !open && opportunity.canReview}
        bookingId={bookingId}
      />
      {opportunity.alreadyReviewed ? (
        <Text className="text-muted text-center py-3">Bạn đã đánh giá chuyến đi này.</Text>
      ) : opportunity.canReview ? (
        <Pressable
          accessibilityRole="button"
          className="min-h-11 items-center justify-center bg-brand-50 rounded-xl p-3"
          onPress={() => setOpen(true)}
        >
          <Text className="text-brand-700 font-bold">Đánh giá tài xế</Text>
        </Pressable>
      ) : (
        <Text className="text-muted text-center py-3">{REVIEW_UNAVAILABLE_TEXT}</Text>
      )}
      {open && opportunity.canReview && (
        <PassengerReviewModal
          opportunity={opportunity}
          onShown={() => {
            if (opportunity.invitationId && user) {
              markReviewShown(user.id, opportunity.invitationId);
              void client
                .mutate({
                  mutation: ACK_REVIEW_INVITATION,
                  variables: { invitationId: opportunity.invitationId },
                })
                .catch(() => {});
            }
          }}
          onClose={() => {
            setOpen(false);
            void q.refetch().catch(() => {});
          }}
        />
      )}
    </View>
  );
}
