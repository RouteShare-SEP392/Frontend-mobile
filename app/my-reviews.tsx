import { ScreenHeader } from '@/components/ui/screen-header';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { EmptyState } from '@/components/ui/primitives';
import React, { useMemo } from 'react';
import { Pressable, SectionList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/context/auth.context';
import { useMyReviews } from '@/hooks/use-my-reviews';
import { SubmittedReviewCard } from '@/components/reviews/submitted-review-card';
import { groupReviewsByMonth } from '@/lib/review-display';

function Content({ bookingId }: { bookingId?: string }) {
  const { page, loading, error, refresh, loadMore, moreBusy, moreError } = useMyReviews(bookingId);
  const sections = useMemo(() => groupReviewsByMonth(page?.items ?? []), [page?.items]);
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title="Đánh giá của tôi" />
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <SubmittedReviewCard item={item} />}
        renderSectionHeader={({ section }) => (
          <Text className="mb-2 mt-1 px-1 text-xs font-bold uppercase tracking-wider text-muted">
            {section.title}
          </Text>
        )}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        refreshing={loading && !!page}
        onRefresh={() => {
          void refresh();
        }}
        ListHeaderComponent={
          <View className="mb-4">
            <Text className="text-sm text-muted">
              {bookingId
                ? 'Đánh giá bạn đã gửi cho đặt chỗ này.'
                : 'Sao và nhận xét bạn đã gửi sau mỗi hành trình.'}
            </Text>
            <Text className="text-xs text-muted mt-1">Đánh giá đã gửi không thể chỉnh sửa.</Text>
            {error && (
              <ErrorState
                variant="inline"
                message="Không tải được đánh giá."
                retryAccessibilityLabel="Tải lại đánh giá"
                onRetry={() => void refresh()}
              />
            )}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <LoadingState />
          ) : error ? undefined : (
            <EmptyState
              art="star"
              title="Chưa có đánh giá đã gửi"
              body="Sau khi bạn gửi đánh giá, nội dung sẽ được lưu tại đây."
            />
          )
        }
        ListFooterComponent={
          page?.hasNextPage ? (
            <View>
              {moreError && (
                <Text className="text-danger text-sm">
                  Chưa tải được trang tiếp theo. Vui lòng thử lại.
                </Text>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Xem thêm đánh giá"
                disabled={moreBusy}
                onPress={() => void loadMore()}
                className="min-h-11 items-center justify-center"
              >
                <Text className="font-semibold text-primary">
                  {moreBusy ? 'Đang tải…' : 'Xem thêm'}
                </Text>
              </Pressable>
            </View>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

export default function MyReviewsScreen() {
  const { user } = useAuth();
  const { bookingId } = useLocalSearchParams<{ bookingId?: string }>();
  if (!user) return <Text>Vui lòng đăng nhập để xem đánh giá.</Text>;
  if (
    bookingId !== undefined &&
    (typeof bookingId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingId))
  )
    return <Text>Thông tin đặt chỗ không hợp lệ.</Text>;
  return <Content key={`${user.id}:${bookingId ?? ''}`} bookingId={bookingId} />;
}
