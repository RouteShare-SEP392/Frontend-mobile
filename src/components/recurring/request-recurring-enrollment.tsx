import { recurringWeekdays } from '@/lib/recurring-enrollment-labels';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { CalendarDays, ChevronRight, Clock3, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  RECURRING_SCHEDULE,
  REQUEST_RECURRING_ENROLLMENT,
} from '@/graphql/recurring/recurring-enrollments';
import { useRecurringAction } from '@/hooks/use-recurring-action';
import type { BookingPreviewApi } from '@/types/booking-api';
import type { RecurringCalendarPage, RecurringEnrollment } from '@/types/recurring-enrollment';
import { EnrollmentStatusBadge } from './enrollment-status-badge';
import { RecurringEnrollmentForm } from './recurring-enrollment-form';
import { RecurringActionFeedback } from './recurring-action-feedback';
import { colors } from '@/theme/colors';

const ACTIVE_ENROLLMENT = gql`
  query ActiveEnrollmentForTemplate($templateId: ID!) {
    myActiveRecurringEnrollment(templateId: $templateId) {
      id
      version
      status
      mode
      scope {
        weekdays
        seatsBooked
        pickup {
          latitude
          longitude
        }
        dropoff {
          latitude
          longitude
        }
        pickupLabel
        dropoffLabel
        pickupWindowStart
        pickupWindowEnd
        maxCostPerKm
      }
    }
  }
`;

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
  const [editing, setEditing] = useState(false);
  const router = useRouter();
  const activeQuery = useQuery<{ myActiveRecurringEnrollment: RecurringEnrollment | null }>(
    ACTIVE_ENROLLMENT,
    { variables: { templateId }, fetchPolicy: 'no-cache' },
  );
  const active = activeQuery.data?.myActiveRecurringEnrollment;
  const pending = active?.status === 'PENDING_APPROVAL';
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
    if (!result) return;
    setSent(true);
    void activeQuery.refetch().catch(() => {});
  }
  return (
    <View className="mb-4">
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setEditing(false);
          setSent(false);
          setOpen(true);
          void activeQuery.refetch().catch(() => {});
        }}
        className="min-h-12 flex-row items-center gap-2 rounded-xl border border-gray-100 bg-surface px-3 py-2"
      >
        <CalendarDays size={17} color={colors.primary} />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="font-semibold text-brand-700">Lịch định kỳ của tài xế</Text>
          {!!template?.weekdays.length && (
            <Text className="text-xs text-muted">
              {template.weekdays.map((day) => recurringWeekdays[day]).join(' · ')}
            </Text>
          )}
        </View>
        {active ? (
          <View className="max-w-[52%] self-center">
            <EnrollmentStatusBadge enrollment={active} />
          </View>
        ) : sent ? (
          <Text className="text-xs font-semibold text-amber-900">Chờ tài xế duyệt</Text>
        ) : null}
        <ChevronRight size={16} color={colors.primary} />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!action.busy) setOpen(false);
        }}
      >
        <View className="flex-1 justify-end bg-ink/40">
          <SafeAreaView edges={['bottom']} className="max-h-[88%] rounded-t-3xl bg-surface">
            <View
              style={{ paddingLeft: 20, paddingRight: 12, paddingVertical: 8 }}
              className="flex-row items-center justify-between border-b border-gray-100"
            >
              <Text className="flex-1 text-lg font-bold text-ink">Lịch định kỳ của tài xế</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng"
                disabled={action.busy}
                className="h-11 w-11 items-center justify-center"
                onPress={() => setOpen(false)}
              >
                <X size={20} color={colors.text} />
              </Pressable>
            </View>
            <ScrollView
              contentContainerStyle={{ padding: 20, gap: 12 }}
              keyboardShouldPersistTaps="handled"
            >
              {sent ? (
                <View className="gap-4">
                  <View
                    accessibilityRole="alert"
                    className="flex-row items-center gap-3 rounded-xl bg-amber-50 p-3"
                  >
                    <View className="h-9 w-9 items-center justify-center rounded-full bg-amber-100">
                      <Clock3 size={17} color={colors.warningStrong} />
                    </View>
                    <View className="flex-1">
                      <Text className="font-semibold text-ink">Đã gửi yêu cầu</Text>
                      <Text className="text-sm text-amber-800">Chờ tài xế duyệt</Text>
                    </View>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    className="min-h-12 items-center justify-center rounded-xl bg-brand-700"
                    onPress={() => {
                      setOpen(false);
                      onContinue();
                    }}
                  >
                    <Text className="font-bold text-on-primary">Tiếp tục đặt chuyến này</Text>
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
                  {open && template && !query.error && (
                    <View className="gap-1 rounded-xl bg-surface-muted px-3 py-3">
                      <View className="flex-row items-center gap-2">
                        <Clock3 size={16} color={colors.primary} />
                        <Text className="flex-1 font-semibold text-ink">
                          Tài xế xuất phát lúc {template.localTime}
                        </Text>
                      </View>
                      <Text className="text-sm text-muted">
                        {template.weekdays.map((day) => recurringWeekdays[day]).join(' · ')}
                      </Text>
                    </View>
                  )}
                  {open && template && template.registrationStatus !== 'OPEN' && (
                    <Text className="text-muted">
                      {template.registrationStatus === 'ARCHIVED'
                        ? 'Lịch định kỳ đã ngừng'
                        : 'Chưa có chuyến mới'}
                    </Text>
                  )}
                  {activeQuery.loading && <Text>Đang kiểm tra đăng ký…</Text>}
                  {activeQuery.error && (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => void activeQuery.refetch().catch(() => {})}
                    >
                      <Text>Không tải được đăng ký. Thử lại</Text>
                    </Pressable>
                  )}
                  {!activeQuery.loading && !activeQuery.error && active && !editing && (
                    <View className="gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
                      <EnrollmentStatusBadge enrollment={active} />
                      <Text className="font-semibold text-ink">
                        {active.scope.pickupLabel} → {active.scope.dropoffLabel}
                      </Text>
                      <Text className="text-sm text-muted">
                        {active.scope.weekdays.map((day) => recurringWeekdays[day]).join(' · ')}
                        {' · '}
                        {active.scope.pickupWindowStart}
                        {active.scope.pickupWindowEnd !== active.scope.pickupWindowStart
                          ? '–' + active.scope.pickupWindowEnd
                          : ''}
                        {' · '}
                        {active.scope.seatsBooked} chỗ
                      </Text>
                      <Text className="text-sm text-muted">
                        {active.mode === 'AUTO_BOOK' ? 'Tự động đặt chỗ' : 'Nhắc tôi xác nhận'}
                      </Text>
                      {pending && template?.registrationStatus === 'OPEN' && (
                        <Pressable
                          accessibilityRole="button"
                          className="min-h-11 items-center justify-center rounded-xl bg-brand-50 px-3"
                          onPress={() => setEditing(true)}
                        >
                          <Text className="font-semibold text-brand-700">Chỉnh sửa yêu cầu</Text>
                        </Pressable>
                      )}
                      {!pending && (
                        <Pressable
                          accessibilityRole="button"
                          className="min-h-11 items-center justify-center rounded-xl border border-gray-200 bg-surface px-3"
                          onPress={() => {
                            setOpen(false);
                            router.push({
                              pathname: '/recurring-enrollment',
                              params: { enrollmentId: active.id },
                            });
                          }}
                        >
                          <Text className="font-semibold text-brand-700">Xem đăng ký</Text>
                        </Pressable>
                      )}
                    </View>
                  )}
                  {!activeQuery.loading &&
                    !activeQuery.error &&
                    activeQuery.data &&
                    (!active || (pending && editing)) &&
                    template?.registrationStatus === 'OPEN' && (
                      <RecurringEnrollmentForm
                        availableWeekdays={template.weekdays}
                        busy={action.busy || action.uncertain}
                        editing={editing}
                        initialMode={editing ? active?.mode : undefined}
                        initialScope={
                          editing && active
                            ? {
                                ...active.scope,
                                weekdays: active.scope.weekdays.filter((day) =>
                                  template.weekdays.includes(day),
                                ),
                              }
                            : {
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
                              }
                        }
                        onSubmit={async (value) =>
                          showEnrollment(
                            await action.run<RecurringEnrollment>(
                              REQUEST_RECURRING_ENROLLMENT,
                              'requestRecurringEnrollment',
                              {
                                ...value,
                                templateId,
                                expectedVersion: template.version,
                                expectedEnrollmentVersion: editing ? active?.version : undefined,
                              },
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
