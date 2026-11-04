import React from 'react';
import { Text, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { displayRating } from '@/lib/review-rules';
import { colors } from '@/theme/colors';

function RatingLine({
  label,
  rating,
  rides,
}: {
  label: string;
  rating?: number | null;
  rides?: number | null;
}) {
  const shown = displayRating(rating, rides);
  return (
    <View className="flex-row items-center mt-1">
      <Text className="text-xs text-muted mr-1">{label}:</Text>
      {shown ? (
        <>
          <Star size={13} color={colors.star} fill={colors.star} />
          <Text className="text-xs font-bold text-ink ml-1">{shown}</Text>
          <Text className="text-xs text-muted"> · {rides} chuyến</Text>
        </>
      ) : (
        <Text className="text-xs text-muted">Chưa có đánh giá</Text>
      )}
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
    totalRidesAsDriver?: number | null;
    totalRidesAsPassenger?: number | null;
  } | null;
  showDriver: boolean;
}) {
  return (
    <View>
      {showDriver && (
        <RatingLine label="Tài xế" rating={user?.ratingAsDriver} rides={user?.totalRidesAsDriver} />
      )}
      <RatingLine
        label="Hành khách"
        rating={user?.ratingAsPassenger}
        rides={user?.totalRidesAsPassenger}
      />
    </View>
  );
}
