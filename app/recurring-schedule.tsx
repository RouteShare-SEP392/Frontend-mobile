import { FlatList, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/context/auth.context';
import { RecurringPage } from '@/components/recurring/recurring-page';
import { useRecurringPageQuery } from '@/hooks/use-recurring-page-query';
import { useRecurringRefresh } from '@/hooks/use-recurring-refresh';
import { RECURRING_SCHEDULE } from '@/graphql/recurring/recurring-enrollments';
import { recurringWeekdays } from '@/lib/recurring-enrollment-labels';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import type { RecurringCalendarDate, RecurringCalendarPage } from '@/types/recurring-enrollment';

export default function Screen() {
  const { user } = useAuth();
  const { templateId } = useLocalSearchParams<{ templateId: string }>();
  return (
    <RecurringPage title="Lịch định kỳ">
      {user && templateId ? (
        <Schedule key={user.id + ':' + templateId} templateId={templateId} />
      ) : (
        <Text className="p-4">Không thể mở lịch định kỳ.</Text>
      )}
    </RecurringPage>
  );
}

function Schedule({ templateId }: { templateId: string }) {
  const q = useRecurringPageQuery<RecurringCalendarDate>(RECURRING_SCHEDULE, 'recurringSchedule', {
    templateId,
  });
  const page = q.page as RecurringCalendarPage | undefined;
  const router = useRouter();
  useRecurringRefresh(() => q.refetch());
  return (
    <FlatList
      data={page?.items ?? []}
      keyExtractor={(row) => row.id}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshing={q.loading}
      onRefresh={() => void q.refetch().catch(() => {})}
      ListHeaderComponent={
        page?.template && (
          <View className="gap-2">
            <Text className="font-bold text-lg">
              {page.template.originName} → {page.template.destinationName}
            </Text>
            <Text>
              Mẫu lịch · {page.template.localTime} ·{' '}
              {page.template.weekdays.map((day) => recurringWeekdays[day]).join(', ')}
            </Text>
            <Text className="font-bold">Chuyến đã đăng</Text>
          </View>
        )
      }
      ListEmptyComponent={
        <Text>
          {q.loading
            ? 'Đang tải…'
            : q.error
              ? 'Không tải được lịch. Kéo xuống để thử lại.'
              : 'Chưa có chuyến sắp tới.'}
        </Text>
      }
      renderItem={({ item }) => (
        <View className="bg-surface rounded-xl p-4 border border-border">
          <Text className="font-bold text-ink">{formatVietnamTimestamp(item.departureTime)}</Text>
          <Text className="text-muted">
            {item.status === 'CANCELLED'
              ? 'Đã hủy'
              : item.canBook
                ? 'Đã đăng · ' + item.totalSeatsOffered + ' chỗ chia sẻ'
                : 'Chuyến không còn mở đặt chỗ'}
          </Text>
          {item.canBook && (
            <Pressable
              accessibilityRole="button"
              className="min-h-11 justify-center"
              onPress={() =>
                router.push({ pathname: '/booking/segment', params: { tripId: item.tripId } })
              }
            >
              <Text className="text-primary font-semibold">Kiểm tra chặng và ghế</Text>
            </Pressable>
          )}
        </View>
      )}
      ListFooterComponent={
        <View>
          {q.moreError && <Text>{q.moreError}</Text>}
          {page?.hasNextPage && (
            <Pressable
              accessibilityRole="button"
              disabled={q.loadingMore}
              className="min-h-11 p-3"
              onPress={() => void q.loadMore()}
            >
              <Text>Tải thêm chuyến</Text>
            </Pressable>
          )}
        </View>
      }
    />
  );
}
