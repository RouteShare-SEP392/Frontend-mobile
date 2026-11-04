import React from 'react';
import { Text, View } from 'react-native';
import { REVIEW_UNAVAILABLE_TEXT } from '@/lib/review-rules';
import type { ReviewDraft, ReviewOpportunity } from '@/types/review';
import { ReviewForm } from './review-form';
import { SubmittedReviewLink } from './submitted-review-link';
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
  return (
    <View className="bg-white rounded-2xl border border-gray-100 p-4 mb-3">
      <View className="flex-row justify-between items-center">
        <Text className="font-bold text-ink flex-1">{item.revieweeName}</Text>
        <Text className="text-brand-700 font-semibold">{item.seats} chỗ</Text>
      </View>
      <Text className="text-xs text-muted mt-2" numberOfLines={2}>
        {item.pickupLabel} → {item.dropoffLabel}
      </Text>
      {item.alreadyReviewed ? (
        <View>
          <Text className="text-muted mt-4">Đã đánh giá</Text>
          <SubmittedReviewLink bookingId={item.bookingId} />
        </View>
      ) : !item.canReview ? (
        <Text className="text-muted mt-4">{REVIEW_UNAVAILABLE_TEXT}</Text>
      ) : (
        <ReviewForm role="DRIVER" value={value} onChange={onChange} disabled={disabled} />
      )}
    </View>
  );
}
