import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { RatingPicker } from '@/components/booking/rating-picker';
import { REVIEW_TAGS, type SubmittedReview } from '@/types/review';
import { historyTime } from '@/lib/fare-breakdown';

export function SubmittedReviewCard({ item }: { item: SubmittedReview }) {
  const router = useRouter();
  const tags = REVIEW_TAGS[item.role].filter(([code]) => item.feedbackCodes.includes(code));
  return (
    <View className="bg-surface border border-border rounded-2xl p-4 mb-3">
      <Text className="text-xs text-muted">
        {item.role === 'PASSENGER' ? 'Bạn đánh giá tài xế' : 'Bạn đánh giá hành khách'}
      </Text>
      <Text className="text-base font-bold text-ink mt-1">{item.revieweeName}</Text>
      <View
        className="flex-row items-center justify-between mt-3"
        accessible
        accessibilityLabel={`${item.rating} trên 5 sao`}
      >
        <RatingPicker value={item.rating} readOnly size={20} />
        <Text className="text-sm font-bold text-ink">{item.rating}/5 sao</Text>
      </View>
      {tags.length > 0 && (
        <View className="flex-row flex-wrap gap-2 mt-3">
          {tags.map(([code, label]) => (
            <Text
              key={code}
              className="text-xs text-primary bg-primary-soft px-3 py-2 rounded-full"
            >
              {label}
            </Text>
          ))}
        </View>
      )}
      {!!item.comment && <Text className="text-sm text-ink leading-6 mt-3">{item.comment}</Text>}
      {!item.comment && tags.length === 0 && (
        <Text className="text-sm text-muted mt-3">Không có nhận xét bổ sung.</Text>
      )}
      <View className="border-t border-border mt-4 pt-3">
        <Text className="text-sm text-ink">
          {item.pickupLabel} → {item.dropoffLabel}
        </Text>
        <Text className="text-xs text-muted mt-1">
          Chuyến {historyTime(item.plannedPickupTime)} · {item.seats} chỗ
        </Text>
        <Text className="text-xs text-muted mt-1">Đã gửi {historyTime(item.createdAt)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Xem chuyến đã đánh giá ${item.revieweeName}`}
          className="min-h-11 justify-center"
          onPress={() =>
            router.push(
              item.role === 'DRIVER'
                ? { pathname: '/published-trip-detail', params: { id: item.tripId } }
                : { pathname: '/booking/[id]', params: { id: item.bookingId } },
            )
          }
        >
          <Text className="text-primary font-semibold">Xem chuyến đi →</Text>
        </Pressable>
      </View>
    </View>
  );
}
