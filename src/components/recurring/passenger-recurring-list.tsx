import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { colors } from '@/theme/colors';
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
          <View className="flex-row items-center gap-3">
            <Text className="flex-1 font-bold text-ink" numberOfLines={2}>
              {item.scope.pickupLabel} → {item.scope.dropoffLabel}
            </Text>
            <ChevronRight size={18} color={colors.primary} />
          </View>
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              {item.stoppedByDriver && item.status === 'STOPPED'
                ? 'Tài xế đã dừng'
                : item.waitingForTrips && item.status === 'APPROVED'
                  ? 'Đã duyệt · Chờ chuyến mới'
                  : enrollmentStatusLabel[item.status]}
            </Text>
            <Text className="text-xs text-muted">
              {item.mode === 'AUTO_BOOK' ? 'Tự đặt' : 'Nhắc sớm'}
            </Text>
          </View>
          <Text className="text-xs text-muted">
            {item.scope.weekdays.map((day) => recurringWeekdays[day]).join('  ')} ·{' '}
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
