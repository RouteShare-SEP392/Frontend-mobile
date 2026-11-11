import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MY_RECURRING_ENROLLMENTS } from '@/graphql/recurring/recurring-enrollments';
import { useRecurringPageQuery } from '@/hooks/use-recurring-page-query';
import { useRecurringRefresh } from '@/hooks/use-recurring-refresh';
import type { RecurringEnrollment } from '@/types/recurring-enrollment';
import { enrollmentStatusLabel, recurringWeekdays } from '@/lib/recurring-enrollment-labels';
export function PassengerRecurringList() {
  const query = useRecurringPageQuery<RecurringEnrollment>(
      MY_RECURRING_ENROLLMENTS,
      'myRecurringEnrollments',
      {},
    ),
    router = useRouter();
  useRecurringRefresh(() => query.refetch());
  return (
    <FlatList
      data={query.page?.items ?? []}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      refreshing={query.loading}
      onRefresh={() => void query.refetch().catch(() => {})}
      ListHeaderComponent={
        <Text>
          Đăng ký dài hạn được quản lý ở đây. Các đặt chỗ đã tạo nằm trong “Chuyến của tôi”.
        </Text>
      }
      ListEmptyComponent={
        query.loading ? (
          <ActivityIndicator />
        ) : (
          <Text>
            {query.error
              ? 'Không tải được đăng ký. Kéo xuống để thử lại.'
              : 'Chưa có đăng ký định kỳ. Tìm chuyến có nhãn “Định kỳ” để đăng ký.'}
          </Text>
        )
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          className="min-h-11 p-4 bg-white rounded-2xl gap-2"
          onPress={() =>
            router.push({ pathname: '/recurring-enrollment', params: { enrollmentId: item.id } })
          }
        >
          <Text className="font-bold">
            {item.scope.pickupLabel} → {item.scope.dropoffLabel}
          </Text>
          <Text>
            {enrollmentStatusLabel[item.status]} ·{' '}
            {item.mode === 'AUTO_BOOK' ? 'Follow' : 'Nhắc sớm'}
          </Text>
          <Text>
            {item.scope.weekdays.map((day) => recurringWeekdays[day]).join(', ')} ·{' '}
            {item.scope.seatsBooked} chỗ
          </Text>
        </Pressable>
      )}
      ListFooterComponent={
        <View>
          {query.moreError && <Text>{query.moreError}</Text>}
          {query.page?.hasNextPage && (
            <Pressable
              accessibilityRole="button"
              disabled={query.loadingMore}
              className="min-h-11 p-3"
              onPress={() => void query.loadMore()}
            >
              <Text>Tải thêm đăng ký</Text>
            </Pressable>
          )}
        </View>
      }
    />
  );
}
