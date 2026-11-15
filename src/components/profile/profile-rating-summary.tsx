import React from 'react';
import { Text, View } from 'react-native';
import { Star } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { displayRating, ratingUnavailableLabel } from '@/lib/review-rules';

function RatingLine({
  label,
  rating,
  rides,
  count,
}: {
  label: string;
  rating?: number | null;
  rides?: number | null;
  count?: number | null;
}) {
  const shown = displayRating(rating, count);
  return (
    <View className="flex-row flex-wrap items-center mt-1">
      <Text className="text-xs text-muted mr-1">{label}:</Text>
      {shown ? (
        <>
          <Icon icon={Star} size="xs" tone="star" filled />
          <Text className="text-xs font-bold text-ink ml-1">{shown}</Text>
          <Text className="text-xs text-muted"> · {count} đánh giá</Text>
        </>
      ) : (
        <Text className="text-xs text-muted">{ratingUnavailableLabel(count)}</Text>
      )}
      {rides != null && <Text className="text-xs text-muted"> · {rides} chuyến</Text>}
    </View>
  );
}

export function ProfileRatingSummary({
  user,
  showDriver,
}: {
  user?: {
    ratingAsDriver?: number | null;
    ratingAsPassenger?: number | null;
    reviewCountAsDriver?: number | null;
    reviewCountAsPassenger?: number | null;
    totalRidesAsDriver?: number | null;
    totalRidesAsPassenger?: number | null;
  } | null;
  showDriver: boolean;
}) {
  return (
    <View>
      {showDriver && (
        <RatingLine
          label="Tài xế"
          rating={user?.ratingAsDriver}
          count={user?.reviewCountAsDriver}
          rides={user?.totalRidesAsDriver}
        />
      )}
      <RatingLine
        label="Hành khách"
        rating={user?.ratingAsPassenger}
        count={user?.reviewCountAsPassenger}
        rides={user?.totalRidesAsPassenger}
      />
    </View>
  );
}
