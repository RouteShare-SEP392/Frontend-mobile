import { useAuth } from '@/context/auth.context';
import { ReviewInvitationHost, markReviewShown } from './review-invitation-host';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useApolloClient, useQuery } from '@apollo/client/react';
import {
  ACK_REVIEW_INVITATION,
  BOOKING_REVIEW_STATE,
  MY_REVIEWS,
} from '@/graphql/queries/review.queries';
import { REVIEW_UNAVAILABLE_TEXT } from '@/lib/review-rules';
import { REVIEW_TAGS, type ReviewOpportunity, type SubmittedReview } from '@/types/review';
import type { CursorPage } from '@/types/booking-api';
import { PassengerReviewModal } from './passenger-review-modal';
import { SubmittedReviewLink } from './submitted-review-link';
import { SubmittedReviewStars } from './submitted-review-card';

function SubmittedBookingReview({
  bookingId,
  onRating,
}: {
  bookingId: string;
  onRating?: (rating: number | null) => void;
}) {
  const { data, loading } = useQuery<{ myReviews: CursorPage<SubmittedReview> }>(MY_REVIEWS, {
    variables: { bookingId, first: 1 },
    fetchPolicy: 'no-cache',
  });
  const review = data?.myReviews.items.find(
    (item) => item.bookingId === bookingId && item.role === 'PASSENGER',
  );
  const rating = review?.rating ?? null;
  useEffect(() => {
    onRating?.(rating);
  }, [onRating, rating]);
  if (!review) {
    return loading ? (
      <Text className="py-3 text-sm text-muted">Đang tải đánh giá…</Text>
    ) : (
      <SubmittedReviewLink bookingId={bookingId} />
    );
  }
  const tags = REVIEW_TAGS.PASSENGER.filter(([code]) => review.feedbackCodes.includes(code));
  return (
    <View className="gap-2 py-2">
      <View className="flex-row items-center gap-2">
        <View className="h-px flex-1 bg-border" />
        <Text className="shrink text-center text-xs text-muted">Bạn đã đánh giá chuyến đi này</Text>
        <View className="h-px flex-1 bg-border" />
      </View>
      {!onRating ? (
        <View accessible accessibilityLabel={`${review.rating} trên 5 sao`} className="self-center">
          <SubmittedReviewStars rating={review.rating} />
        </View>
      ) : null}
      {tags.length ? (
        <View className="flex-row flex-wrap gap-1.5">
          {tags.map(([code, label]) => (
            <Text
              key={code}
              className="rounded-full bg-primary-soft px-2.5 py-1 text-xs text-primary"
            >
              {label}
            </Text>
          ))}
        </View>
      ) : null}
      {review.comment ? <Text className="text-sm leading-5 text-ink">{review.comment}</Text> : null}
    </View>
  );
}
export function BookingReviewAction({
  bookingId,
  autoInvite = true,
  onRating,
}: {
  bookingId: string;
  autoInvite?: boolean;
  onRating?: (rating: number | null) => void;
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
      {opportunity.alreadyReviewed && user ? (
        <SubmittedBookingReview
          key={`${user.id}:${bookingId}`}
          bookingId={bookingId}
          onRating={onRating}
        />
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
