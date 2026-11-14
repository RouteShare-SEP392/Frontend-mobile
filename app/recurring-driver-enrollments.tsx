import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/context/auth.context';
import { RecurringPage } from '@/components/recurring/recurring-page';
import { RecurringActionFeedback } from '@/components/recurring/recurring-action-feedback';
import { useRecurringAction } from '@/hooks/use-recurring-action';
import { useRecurringPageQuery } from '@/hooks/use-recurring-page-query';
import { useRecurringRefresh } from '@/hooks/use-recurring-refresh';
import {
  DRIVER_RECURRING_ENROLLMENTS,
  APPROVE_RECURRING_ENROLLMENT,
  REJECT_RECURRING_ENROLLMENT,
  STOP_RECURRING_ENROLLMENT,
} from '@/graphql/recurring/recurring-enrollments';
import { enrollmentStatusLabel, recurringWeekdays } from '@/lib/recurring-enrollment-labels';
import type { RecurringEnrollment } from '@/types/recurring-enrollment';

export default function Screen() {
  const { user } = useAuth();
  const { templateId } = useLocalSearchParams<{ templateId: string }>();
  return (
    <RecurringPage title="Khách định kỳ">
      {user && templateId ? (
        <List key={user.id + ':' + templateId} templateId={templateId} />
      ) : (
        <Text>Không thể mở danh sách.</Text>
      )}
    </RecurringPage>
  );
}

function List({ templateId }: { templateId: string }) {
  const q = useRecurringPageQuery<RecurringEnrollment>(
    DRIVER_RECURRING_ENROLLMENTS,
    'driverRecurringEnrollments',
    { templateId },
  );
  const action = useRecurringAction('driver:' + templateId);
  useRecurringRefresh(() => q.refetch());
  const choices = {
    approve: {
      title: 'Duyệt đăng ký',
      document: APPROVE_RECURRING_ENROLLMENT,
      field: 'approveRecurringEnrollment',
      message: 'Duyệt phạm vi này cho các chuyến đăng sau.',
    },
    reject: {
      title: 'Từ chối đăng ký',
      document: REJECT_RECURRING_ENROLLMENT,
      field: 'rejectRecurringEnrollment',
      message: 'Khách sẽ nhận được thông báo từ chối.',
    },
    stop: {
      title: 'Dừng đăng ký',
      document: STOP_RECURRING_ENROLLMENT,
      field: 'stopRecurringEnrollment',
      message: 'Các đặt chỗ hiện có của khách vẫn được giữ.',
    },
  };
  function confirm(item: RecurringEnrollment, choice: keyof typeof choices) {
    const { title, document, field, message } = choices[choice];
    const dates = item.retainedUpcomingDates ?? [];
    const retained = dates.map((date) => date.split('-').reverse().join('/')).join(', ');
    const confirmation =
      choice === 'stop' && dates.length
        ? `Các đặt chỗ định kỳ đã tạo vẫn được giữ: ${retained}.`
        : message;
    Alert.alert(title, confirmation, [
      { text: 'Quay lại', style: 'cancel' },
      {
        text: 'Xác nhận',
        onPress: () =>
          void action
            .run(document, field, {
              enrollmentId: item.id,
              expectedVersion: item.version,
            })
            .then((result) => result && q.refetch().catch(() => {})),
      },
    ]);
  }
  return (
    <FlatList
      data={q.page?.items ?? []}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshing={q.loading}
      onRefresh={() => void q.refetch().catch(() => {})}
      ListHeaderComponent={
        <RecurringActionFeedback
          {...action}
          onRetry={async () => {
            if (await action.retry()) await q.refetch().catch(() => {});
          }}
        />
      }
      ListEmptyComponent={
        <Text>
          {q.loading
            ? 'Đang tải…'
            : q.error
              ? 'Không tải được danh sách. Kéo xuống để thử lại.'
              : 'Chưa có khách đăng ký.'}
        </Text>
      }
      renderItem={({ item }) => (
        <View className="bg-white p-4 rounded-xl gap-2">
          <Text className="font-bold">{item.passengerName || 'Khách'}</Text>
          <Text>
            {enrollmentStatusLabel[item.status]} ·{' '}
            {item.mode === 'AUTO_BOOK' ? 'Tự động đặt chỗ' : 'Nhắc xác nhận'}
          </Text>
          <Text>
            {item.scope.pickupLabel} → {item.scope.dropoffLabel} · {item.scope.seatsBooked} chỗ
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {item.scope.weekdays.map((day) => (
              <Text
                key={day}
                className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700"
              >
                {recurringWeekdays[day]}
              </Text>
            ))}
          </View>
          <Text className="text-muted">
            {item.scope.pickupWindowStart}–{item.scope.pickupWindowEnd}
          </Text>
          <Text>Tối đa {item.scope.maxCostPerKm} đồng/km</Text>
          {(item.status === 'PENDING_APPROVAL'
            ? (['approve', 'reject'] as const)
            : item.status === 'APPROVED' || item.status === 'NEEDS_CONSENT'
              ? (['stop'] as const)
              : []
          ).map((choice) => (
            <Pressable
              key={choice}
              accessibilityRole="button"
              disabled={action.busy || action.uncertain}
              className="min-h-11 justify-center"
              onPress={() => confirm(item, choice)}
            >
              <Text className="text-brand-700">{choices[choice].title}</Text>
            </Pressable>
          ))}
        </View>
      )}
      ListFooterComponent={
        <View>
          {q.moreError && <Text>{q.moreError}</Text>}
          {q.page?.hasNextPage && (
            <Pressable
              accessibilityRole="button"
              disabled={q.loadingMore}
              className="min-h-11 p-3"
              onPress={() => void q.loadMore()}
            >
              <Text>Tải thêm khách</Text>
            </Pressable>
          )}
        </View>
      }
    />
  );
}
