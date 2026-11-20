import { UberGlyph } from '@/components/ui/uber-glyph';
import React, { useCallback } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DriverReviewRow } from '@/components/reviews/driver-review-row';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useAuth } from '@/context/auth.context';
import { useTripReviews } from '@/hooks/use-trip-reviews';
import type { ReviewOpportunity } from '@/types/review';

function Content({ tripId }: { tripId: string }) {
  const router = useRouter();
  const {
    items,
    loading,
    queryError,
    refetch,
    getDraft,
    setDraft,
    busy,
    error,
    missingReason,
    entriesCount,
    hasReviewable,
    submit,
  } = useTripReviews(tripId);

  const renderItem = useCallback(
    ({ item }: { item: ReviewOpportunity }) => (
      <DriverReviewRow
        item={item}
        value={getDraft(item.bookingId)}
        disabled={busy}
        onChange={(v) => setDraft(item.bookingId, v)}
      />
    ),
    [getDraft, setDraft, busy],
  );

  return (
    <Screen
      keyboardAvoiding
      header={
        <ScreenHeader
          title="Đánh giá khách"
          right={
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              className="min-h-11 justify-center pl-4"
              onPress={() => router.replace('/(tabs)')}
            >
              <Text className="text-primary font-semibold">Để sau</Text>
            </Pressable>
          }
        />
      }
      footer={
        <View className="gap-2">
          {error ? (
            <Text accessibilityRole="alert" className="text-danger">
              {error}
            </Text>
          ) : null}
          {missingReason.length > 0 ? (
            <Text className="text-danger">
              Cần nhập lý do đánh giá thấp cho:{' '}
              {missingReason.map((i) => i.revieweeName).join(', ')}
            </Text>
          ) : null}
          <Button
            size="lg"
            fullWidth
            loading={busy}
            disabled={!entriesCount || missingReason.length > 0 || busy}
            onPress={() => void submit()}
          >
            Gửi {entriesCount || ''} đánh giá
          </Button>
          {!hasReviewable ? (
            <Button
              variant="ghost"
              fullWidth
              accessibilityLabel="Về trang chủ"
              onPress={() => router.replace('/(tabs)')}
            >
              <UberGlyph name="home" size={24} tone="primary" />
            </Button>
          ) : null}
        </View>
      }
    >
      {loading && !items ? (
        <LoadingState />
      ) : queryError ? (
        <ErrorState message="Chưa tải được danh sách khách." onRetry={() => void refetch()} />
      ) : (
        <FlatList
          data={items ?? []}
          renderItem={renderItem}
          keyExtractor={(i) => i.bookingId}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16 }}
          ListHeaderComponent={
            <Text className="text-muted mb-4">
              Đánh giá riêng từng người đặt chỗ. Khách chưa chọn sao sẽ được bỏ qua.
            </Text>
          }
          ListEmptyComponent={
            <EmptyState
              art="star"
              title="Chưa có hành trình đủ điều kiện đánh giá"
              body="Khi có hành khách hoàn thành chuyến, bạn có thể gửi đánh giá tại đây."
            />
          }
        />
      )}
    </Screen>
  );
}

export default function TripReviewsScreen() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const { user } = useAuth();
  if (!user || !tripId || !/^[-0-9a-f]{36}$/i.test(tripId)) {
    return <Text>Thông tin chuyến không hợp lệ.</Text>;
  }
  return <Content key={`${user.id}:${tripId}`} tripId={tripId} />;
}
