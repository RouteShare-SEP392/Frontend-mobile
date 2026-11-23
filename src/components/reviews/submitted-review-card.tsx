import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Star } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { Avatar } from '@/components/ui/primitives';
import { REVIEW_TAGS, type SubmittedReview } from '@/types/review';
import { reviewTripDate, shortPlace } from '@/lib/review-display';

export function SubmittedReviewStars({ rating }: { rating: number }) {
  return (
    <View className="flex-row">
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} icon={Star} size="xs" tone={n <= rating ? 'star' : 'border-strong'} filled />
      ))}
    </View>
  );
}

/**
 * A review the user sent. Whole card opens the trip; who/stars first, then route and date
 * on one muted line, then optional tags and comment (nothing shown when both are empty).
 */
export function SubmittedReviewCard({ item }: { item: SubmittedReview }) {
  const router = useRouter();
  const tags = REVIEW_TAGS[item.role].filter(([code]) => item.feedbackCodes.includes(code));
  // role is the reviewer's side: a PASSENGER reviews the driver, a DRIVER reviews a passenger.
  const revieweeRole = item.role === 'PASSENGER' ? 'Tài xế' : 'Hành khách';
  const route = [shortPlace(item.pickupLabel), shortPlace(item.dropoffLabel)]
    .filter(Boolean)
    .join(' → ');
  const date = reviewTripDate(item.plannedPickupTime);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Xem chuyến đã đánh giá ${item.revieweeName}, ${item.rating} trên 5 sao`}
      onPress={() =>
        router.push(
          item.role === 'DRIVER'
            ? { pathname: '/published-trip-detail', params: { id: item.tripId } }
            : { pathname: '/booking/[id]', params: { id: item.bookingId } },
        )
      }
      className="mb-3 flex-row rounded-2xl border border-border bg-surface p-4 active:bg-canvas"
    >
      <Avatar name={item.revieweeName} size={40} />
      <View className="ml-3 flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="shrink text-base font-bold text-ink" numberOfLines={1}>
            {item.revieweeName}
          </Text>
          <Text className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-semibold text-muted">
            {revieweeRole}
          </Text>
          <View className="ml-auto">
            <SubmittedReviewStars rating={item.rating} />
          </View>
        </View>
        {route || date ? (
          <View className="mt-1 flex-row items-center">
            {route ? (
              <Text className="shrink text-xs text-muted" numberOfLines={1}>
                {route}
              </Text>
            ) : null}
            {date ? (
              <Text className="text-xs text-muted">
                {route ? ' · ' : ''}
                {date}
              </Text>
            ) : null}
          </View>
        ) : null}
        {tags.length > 0 && (
          <View className="mt-2.5 flex-row flex-wrap gap-1.5">
            {tags.map(([code, label]) => (
              <Text
                key={code}
                className="rounded-full bg-primary-soft px-2.5 py-1 text-xs text-primary"
              >
                {label}
              </Text>
            ))}
          </View>
        )}
        {!!item.comment && (
          <Text className="mt-2.5 text-sm leading-5 text-ink">{item.comment}</Text>
        )}
      </View>
      <View className="ml-2 justify-center">
        <Icon icon={ChevronRight} size="sm" tone="subtle" />
      </View>
    </Pressable>
  );
}
