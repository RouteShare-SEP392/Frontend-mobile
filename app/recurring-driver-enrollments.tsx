import { Alert, FlatList, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/context/auth.context';
import { RecurringPage } from '@/components/recurring/recurring-page';
import { DriverEnrollmentList } from '@/components/recurring/driver-enrollment-list';
import { View } from 'lucide-react-native';
import Pressable from 'react-native-gesture-handler/lib/typescript/components/Pressable';
import { enrollmentStatusLabel, recurringWeekdays } from '@/lib/recurring-enrollment-labels';
import { RecurringActionFeedback } from '@/components/recurring/recurring-action-feedback';
import { DRIVER_RECURRING_ENROLLMENTS, APPROVE_RECURRING_ENROLLMENT, REJECT_RECURRING_ENROLLMENT, STOP_RECURRING_ENROLLMENT } from '@/graphql/recurring/recurring-enrollments';
import { useRecurringAction } from '@/hooks/use-recurring-action';
import { useRecurringPageQuery } from '@/hooks/use-recurring-page-query';
import { useRecurringRefresh } from '@/hooks/use-recurring-refresh';
import { RecurringEnrollment } from '@/types/recurring-enrollment';

export default function Screen() {
  const { user } = useAuth();
  const { templateId } = useLocalSearchParams<{ templateId: string }>();
  return (
    <RecurringPage title="Khách định kỳ">
      {user && templateId ? (
        <DriverEnrollmentList key={user.id + ':' + templateId} templateId={templateId} />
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
    Alert.alert(title, message, [
      { text: 'Quay lại', style: 'cancel' },
      {
        text: 'Xác nhận',
        onPress: () =>
          void action
            .run(document, field, {
              enrollmentId: item.id,
              expectedVersion: item.version,
            })
            .then((result: any) => result && q.refetch().catch(() => { })),
      },
    ]);
  }
  return (
    <FlatList
      data={q.page?.items ?? []}
      keyExtractor={(item: { id: any; }) => item.id}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshing={q.loading}
      onRefresh={() => void q.refetch().catch(() => { })}
      ListHeaderComponent={
        <RecurringActionFeedback
          {...action}
          onRetry={async () => {
            if (await action.retry()) await q.refetch().catch(() => { });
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
        <View className="bg-surface p-4 rounded-xl gap-2 border border-border">
          <Text className="font-bold text-ink">{item.passengerName || 'Khách'}</Text>
          <Text className="text-ink">
            {enrollmentStatusLabel[item.status]} ·{' '}
            {item.mode === 'AUTO_BOOK' ? 'Follow' : 'Nhắc sớm'}
          </Text>
          <Text className="text-ink">
            {item.scope.pickupLabel} → {item.scope.dropoffLabel} · {item.scope.seatsBooked} chỗ
          </Text>
          <Text className="text-muted">
            {item.scope.weekdays.map((day: string | number) => recurringWeekdays[day]).join(', ')} ·{' '}
            {item.scope.pickupWindowStart}–{item.scope.pickupWindowEnd}
          </Text>
          <Text className="text-muted">Tối đa {item.scope.maxCostPerKm} đồng/km</Text>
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
              <Text className="text-primary font-semibold">{choices[choice].title}</Text>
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
