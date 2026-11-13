import { useAuth } from '@/context/auth.context';
import { ReviewInvitationHost, markReviewShown } from './review-invitation-host';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { ACK_REVIEW_INVITATION, BOOKING_REVIEW_STATE } from '@/graphql/queries/review.queries';
import { REVIEW_UNAVAILABLE_TEXT } from '@/lib/review-rules';
import type { ReviewOpportunity } from '@/types/review';
import { PassengerReviewModal } from './passenger-review-modal';
import { SubmittedReviewLink } from './submitted-review-link';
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
  if (q.error)
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tải lại trạng thái đánh giá"
        className="min-h-11 justify-center"
        onPress={() => {
          void q.refetch().catch(() => {});
        }}
      >
        <Text className="text-danger">Chưa tải được trạng thái đánh giá. Chạm để thử lại.</Text>
      </Pressable>
    );
  if (!opportunity || opportunity.role !== 'PASSENGER') return null;
  return (
    <View className="mt-3">
      <ReviewInvitationHost
        enabled={autoInvite && !open && opportunity.canReview}
        bookingId={bookingId}
      />
      {opportunity.alreadyReviewed ? (
        <View>
          <Text className="text-muted text-center py-3">Bạn đã đánh giá chuyến đi này.</Text>
          <SubmittedReviewLink bookingId={bookingId} />
        </View>
      ) : opportunity.canReview ? (
        <Pressable
          accessibilityRole="button"
          className="min-h-11 items-center justify-center bg-primary-soft rounded-xl p-3"
          onPress={() => setOpen(true)}
        >
          <Text className="text-primary font-bold">Đánh giá tài xế</Text>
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
