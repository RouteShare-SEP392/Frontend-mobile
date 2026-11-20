import React from 'react';
import { Text, View } from 'react-native';
import { Avatar } from '@/components/ui/primitives';
import { REVIEW_UNAVAILABLE_TEXT } from '@/lib/review-rules';
import { REVIEW_TAGS, type ReviewDraft, type ReviewOpportunity } from '@/types/review';
import { ReviewForm } from './review-form';
import { SubmittedReviewStars } from './submitted-review-card';
export function DriverReviewRow({
  item,
  value,
  onChange,
  disabled,
}: {
  item: ReviewOpportunity;
  value: ReviewDraft;
  onChange: (v: ReviewDraft) => void;
  disabled: boolean;
}) {
  const review = item.alreadyReviewed ? item.submittedReview : null;
  const tags = review
    ? REVIEW_TAGS.DRIVER.filter(([code]) => review.feedbackCodes.includes(code))
    : [];
  return (
    <View className="mb-3 rounded-2xl border border-border bg-surface px-3.5 py-3">
      <View className="flex-row items-center gap-3">
        <Avatar name={item.revieweeName} uri={item.revieweeAvatarUrl} size={36} />
        <View className="min-w-0 flex-1">
          <Text className="font-bold text-ink" numberOfLines={1}>
            {item.revieweeName}
          </Text>
          {review ? (
            <View
              accessible
              accessibilityLabel={review.rating + ' trên 5 sao'}
              className="mt-0.5 self-start"
            >
              <SubmittedReviewStars rating={review.rating} />
            </View>
          ) : null}
        </View>
        <Text className="shrink-0 text-xs font-medium text-muted">{item.seats} chỗ</Text>
      </View>
      <View className="ml-12 mt-1.5 gap-1.5">
        <Text className="text-xs leading-4 text-muted" numberOfLines={2}>
          {item.pickupLabel} → {item.dropoffLabel}
        </Text>
        {tags.length > 0 ? (
          <View className="flex-row flex-wrap gap-1">
            {tags.map(([code, label]) => (
              <Text
                key={code}
                className="rounded-full bg-primary-soft px-2 py-0.5 text-xs text-primary"
              >
                {label}
              </Text>
            ))}
          </View>
        ) : null}
        {review?.comment ? (
          <Text className="text-sm leading-5 text-ink">{review.comment}</Text>
        ) : null}
        {item.alreadyReviewed && !review ? (
          <Text className="text-xs text-muted">Đã đánh giá</Text>
        ) : null}
        {!item.alreadyReviewed && !item.canReview ? (
          <Text className="text-xs text-muted">{REVIEW_UNAVAILABLE_TEXT}</Text>
        ) : null}
      </View>
      {item.canReview && !item.alreadyReviewed ? (
        <ReviewForm role="DRIVER" value={value} onChange={onChange} disabled={disabled} />
      ) : null}
    </View>
  );
}
