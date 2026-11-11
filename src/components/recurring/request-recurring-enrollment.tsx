import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import {
  RECURRING_SCHEDULE,
  REQUEST_RECURRING_ENROLLMENT,
} from '@/graphql/recurring/recurring-enrollments';
import { useRecurringAction } from '@/hooks/use-recurring-action';
import type { BookingPreviewApi } from '@/types/booking-api';
import type { RecurringCalendarPage, RecurringEnrollment } from '@/types/recurring-enrollment';
import { RecurringEnrollmentForm } from './recurring-enrollment-form';
import { RecurringActionFeedback } from './recurring-action-feedback';

export function RequestRecurringEnrollment({
  templateId,
  preview,
}: {
  templateId: string;
  preview: BookingPreviewApi;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const action = useRecurringAction('request:' + templateId);
  const query = useQuery<{ recurringSchedule: RecurringCalendarPage }>(RECURRING_SCHEDULE, {
    variables: { templateId, first: 1 },
    skip: !open,
    fetchPolicy: 'no-cache',
  });
  const template = query.data?.recurringSchedule.template;
  const pickup = new Date(Date.parse(preview.plannedPickupTime) + 7 * 3600000)
    .toISOString()
    .slice(11, 16);
  function showEnrollment(result: RecurringEnrollment | null) {
    if (result)
      router.push({ pathname: '/recurring-enrollment', params: { enrollmentId: result.id } });
  }
  return (
    <View className="bg-white rounded-xl p-4 mb-4">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        className="min-h-11 justify-center"
        disabled={action.busy || action.uncertain}
        onPress={() => setOpen((value) => !value)}
      >
        <Text className="font-bold">Đăng ký đi định kỳ</Text>
      </Pressable>
      {open && query.loading && <Text>Đang tải mẫu lịch…</Text>}
      {open && query.error && (
        <Pressable
          accessibilityRole="button"
          className="min-h-11"
          onPress={() => void query.refetch().catch(() => {})}
        >
          <Text>Không tải được mẫu lịch. Thử lại</Text>
        </Pressable>
      )}
      {open && template && (
        <RecurringEnrollmentForm
          availableWeekdays={template.weekdays}
          busy={action.busy || action.uncertain}
          initialScope={{
            weekdays: [],
            seatsBooked: preview.seatsBooked,
            pickup: { latitude: preview.pickupLatitude, longitude: preview.pickupLongitude },
            dropoff: { latitude: preview.dropoffLatitude, longitude: preview.dropoffLongitude },
            pickupLabel: preview.pickupLabel,
            dropoffLabel: preview.dropoffLabel,
            pickupWindowStart: pickup,
            pickupWindowEnd: pickup,
            maxCostPerKm: template.costPerKm,
          }}
          onSubmit={async (value) =>
            showEnrollment(
              await action.run<RecurringEnrollment>(
                REQUEST_RECURRING_ENROLLMENT,
                'requestRecurringEnrollment',
                { ...value, templateId, expectedVersion: template.version },
              ),
            )
          }
        />
      )}
      <RecurringActionFeedback
        {...action}
        onRetry={async () => showEnrollment(await action.retry<RecurringEnrollment>())}
      />
    </View>
  );
}
