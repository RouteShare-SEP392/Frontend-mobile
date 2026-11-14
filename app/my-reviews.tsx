import { ChevronLeft } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { ScreenHeader } from '@/components/ui/screen-header';
import { MY_REVIEWS } from '@/graphql/queries/review.queries';
import { useAuth } from '@/context/auth.context';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import { SubmittedReviewCard } from '@/components/reviews/submitted-review-card';
import type { SubmittedReview } from '@/types/review';
import type { CursorPage } from '@/types/booking-api';
import { appendPage } from '@/lib/booking-pagination';

function Content({ bookingId }: { bookingId?: string }) {
  const visible = useScreenVisible();
  const query = useQuery<{ myReviews: CursorPage<SubmittedReview> }>(MY_REVIEWS, {
    variables: { first: 20, bookingId },
    skip: !visible,
    fetchPolicy: 'no-cache',
  });
  const page = query.data?.myReviews;
  const moreLock = useRef(false);
  const [moreBusy, setMoreBusy] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const refresh = async () => {
    if (!visible || moreLock.current || query.loading) return;
    moreLock.current = true;
    setMoreError(false);
    try {
      await query.refetch();
    } catch {
      /* Query error is rendered below. */
    } finally {
      moreLock.current = false;
    }
  };
  const loadMore = async () => {
    if (!visible || query.loading || !page?.hasNextPage || !page.endCursor || moreLock.current)
      return;
    moreLock.current = true;
    setMoreBusy(true);
    setMoreError(false);
    try {
      await query.fetchMore({
        variables: { after: page.endCursor },
        updateQuery: (previous, { fetchMoreResult }) =>
          fetchMoreResult
            ? { myReviews: appendPage(previous.myReviews, fetchMoreResult.myReviews) }
            : previous,
      });
    } catch {
      setMoreError(true);
    } finally {
      moreLock.current = false;
      setMoreBusy(false);
    }
  };
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="flex-row items-center bg-white px-4 py-2 gap-4">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          className="h-11 w-11 items-center justify-center rounded-xl bg-brand-50 self-start"
          onPress={() => router.back()}
        >
          <ChevronLeft size={24} color="#16634b" />
        </Pressable>
        <Text className="font-bold text-lg text-ink">Đánh giá của tôi</Text>
      </View>
      <FlatList
        data={page?.items ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <SubmittedReviewCard item={item} />}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        refreshing={query.loading && !!page}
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
            {query.error && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tải lại đánh giá"
                onPress={() => {
                  void refresh();
                }}
                className="min-h-11 justify-center mt-3"
              >
                <Text className="text-red-700">Không tải được đánh giá. Chạm để thử lại.</Text>
              </Pressable>
            )}
          </View>
        }
        ListEmptyComponent={
          query.loading ? (
            <ActivityIndicator />
          ) : query.error ? null : (
            <View className="bg-white rounded-2xl p-6">
              <Text className="text-ink font-semibold">Chưa có đánh giá đã gửi</Text>
              <Text className="text-sm text-muted mt-2">
                Sau khi bạn gửi đánh giá, nội dung sẽ được lưu tại đây.
              </Text>
            </View>
          )
        }
        ListFooterComponent={
          page?.hasNextPage ? (
            <View>
              {moreError && (
                <Text className="text-red-700 text-sm">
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
                <Text className="font-semibold text-brand-700">
                  {moreBusy ? 'Đang tải…' : 'Xem thêm'}
                </Text>
              </Pressable>
            </View>
          ) : null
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
