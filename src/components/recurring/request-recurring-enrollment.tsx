import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useQuery } from '@apollo/client/react';
import { CalendarDays, ChevronRight, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
  onContinue,
}: {
  templateId: string;
  preview: BookingPreviewApi;
  onContinue: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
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
    if (result) setSent(true);
  }
  return (
    <View className="mb-4">
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        className="min-h-11 flex-row items-center gap-2 self-start"
      >
        <CalendarDays size={17} color="#16634b" />
        <Text className="font-semibold text-brand-700">Chọn lịch định kỳ</Text>
        <ChevronRight size={16} color="#16634b" />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!action.busy) setOpen(false);
        }}
      >
        <View className="flex-1 justify-end bg-black/40">
          <SafeAreaView edges={['bottom']} className="max-h-[88%] rounded-t-3xl bg-white">
            <View className="flex-row items-center justify-between px-5 pt-3">
              <Text className="text-lg font-bold text-ink">Lịch định kỳ</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng"
                disabled={action.busy}
                className="h-11 w-11 items-center justify-center"
                onPress={() => setOpen(false)}
              >
                <X size={20} color="#334155" />
              </Pressable>
            </View>
            <ScrollView
              contentContainerStyle={{ padding: 20, gap: 12 }}
              keyboardShouldPersistTaps="handled"
            >
              {sent ? (
                <View className="gap-3">
                  <Text accessibilityRole="alert" className="font-bold text-ink">
                    Đã gửi yêu cầu · Chờ tài xế duyệt
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    className="min-h-12 items-center justify-center rounded-xl bg-brand-700"
                    onPress={() => {
                      setOpen(false);
                      onContinue();
                    }}
                  >
                    <Text className="font-bold text-white">Tiếp tục đặt chuyến này</Text>
                  </Pressable>
                </View>
              ) : (
                <>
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
                  {open && template && template.registrationStatus !== 'OPEN' && (
                    <Text className="text-muted">
                      {template.registrationStatus === 'ARCHIVED'
                        ? 'Lịch định kỳ đã ngừng'
                        : 'Chưa có chuyến mới'}
                    </Text>
                  )}
                  {open && template?.registrationStatus === 'OPEN' && (
                    <RecurringEnrollmentForm
                      availableWeekdays={template.weekdays}
                      busy={action.busy || action.uncertain}
                      initialScope={{
                        weekdays: [],
                        seatsBooked: preview.seatsBooked,
                        pickup: {
                          latitude: preview.pickupLatitude,
                          longitude: preview.pickupLongitude,
                        },
                        dropoff: {
                          latitude: preview.dropoffLatitude,
                          longitude: preview.dropoffLongitude,
                        },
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
                </>
              )}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}
