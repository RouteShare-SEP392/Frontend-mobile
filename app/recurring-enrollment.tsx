import { RouteConnector } from '@/components/recurring/route-connector';
import { EnrollmentStatusBadge } from '@/components/recurring/enrollment-status-badge';
import { CalendarDays, CalendarX2, ChevronDown, ChevronUp, Repeat2 } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  PREPARE_RECURRING_CANCELLATION,
  CANCEL_RECURRING_BOOKINGS,
  RECURRING_SCHEDULE,
  RENEW_RECURRING_CONSENT,
} from '@/graphql/recurring/recurring-enrollments';
import { RecurringEnrollmentForm } from '@/components/recurring/recurring-enrollment-form';
import { useRecurringAction } from '@/hooks/use-recurring-action';
import { RecurringCancellationReview } from '@/components/recurring/recurring-cancellation-review';
import type {
  RecurringCalendarPage,
  RecurringCancellationPreview,
  RecurringCancellationResult,
} from '@/types/recurring-enrollment';
import { useAuth } from '@/context/auth.context';
import { useRecurringEnrollment } from '@/hooks/use-recurring-enrollment';
import { useRecurringRefresh } from '@/hooks/use-recurring-refresh';
import { RecurringPage } from '@/components/recurring/recurring-page';
import { RecurringActionFeedback } from '@/components/recurring/recurring-action-feedback';
import {
  recurringDateState,
  recurringWeekdays,
  recurringLocalDate,
  recurringReason,
} from '@/lib/recurring-enrollment-labels';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';

export default function Screen() {
  const { enrollmentId } = useLocalSearchParams<{ enrollmentId: string }>();
  const { user } = useAuth();
  return user && enrollmentId ? (
    <Details key={user.id + ':' + enrollmentId} id={enrollmentId} actorId={user.id} />
  ) : (
    <RecurringPage title="Đăng ký định kỳ">
      <Text className="p-4">Đăng nhập để xem đăng ký.</Text>
    </RecurringPage>
  );
}

function Details({ id, actorId }: { id: string; actorId: string }) {
  const r = useRecurringEnrollment(id);
  const router = useRouter();
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const [showModes, setShowModes] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [renewing, setRenewing] = useState(false);
  const dates = r.dates.data?.recurringEnrollmentOccurrences.items;
  const nextDeadline = dates?.reduce((next, date) => {
    const deadline = Date.parse(date.priorityUntil ?? '');
    return date.state === 'INVITED' && !date.releasedAt && deadline > now
      ? Math.min(next, deadline)
      : next;
  }, Infinity);
  useEffect(() => {
    if (nextDeadline === undefined || !Number.isFinite(nextDeadline)) return;
    const timer = setTimeout(
      () => setNow(Date.now()),
      Math.min(2147483647, Math.max(1, nextDeadline - Date.now())),
    );
    return () => clearTimeout(timer);
  }, [nextDeadline, now]);
  useRecurringRefresh(() => {
    setNow(Date.now());
    return r.refresh();
  });
  const e = r.enrollment;
  const schedule = useQuery<{ recurringSchedule: RecurringCalendarPage }>(RECURRING_SCHEDULE, {
    variables: { templateId: e?.templateId, first: 1 },
    skip: !e,
    fetchPolicy: 'no-cache',
  });
  if (r.query.error || !e)
    return (
      <RecurringPage title="Đăng ký định kỳ">
        <Pressable accessibilityRole="button" className="p-4" onPress={() => void r.refresh()}>
          <Text>{r.query.loading ? 'Đang tải…' : 'Không tải được đăng ký. Thử lại'}</Text>
        </Pressable>
      </RecurringPage>
    );
  const mine = e.passengerId === actorId;
  const pending = e.status === 'PENDING_APPROVAL';
  const showDates = !pending || Boolean(dates?.length);
  const busy = r.action.busy || r.action.uncertain;
  return (
    <RecurringPage title="Đăng ký định kỳ">
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View className="gap-3 rounded-2xl border border-gray-100 bg-white p-4">
          <View className="flex-row items-start gap-2">
            <View className="flex-1 flex-row flex-wrap items-center gap-2">
              <View className="flex-row items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1">
                <Repeat2 size={14} color="#4338ca" />
                <Text className="text-xs font-semibold text-indigo-700">Hằng tuần</Text>
              </View>
              <EnrollmentStatusBadge enrollment={e} />
            </View>
            {mine && e.status === 'APPROVED' && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Dừng đăng ký lịch này"
                disabled={busy}
                className="h-11 w-11 items-center justify-center rounded-xl bg-red-50"
                onPress={() =>
                  Alert.alert(
                    'Dừng đăng ký định kỳ',
                    'Các đặt chỗ đã tạo từ lịch này vẫn được giữ.',
                    [
                      { text: 'Quay lại', style: 'cancel' },
                      { text: 'Dừng đăng ký', style: 'destructive', onPress: () => void r.stop() },
                    ],
                  )
                }
              >
                <CalendarX2 size={18} color="#b91c1c" />
              </Pressable>
            )}
          </View>
          {mine && e.driverName && (
            <View className="flex-row items-center gap-3 border-b border-gray-100 pb-3">
              {e.driverAvatarUrl && e.driverAvatarUrl !== failedAvatar ? (
                <Image
                  source={{ uri: e.driverAvatarUrl }}
                  className="h-10 w-10 rounded-full"
                  onError={() => setFailedAvatar(e.driverAvatarUrl ?? undefined)}
                />
              ) : (
                <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-50">
                  <Text className="font-bold text-brand-700">
                    {e.driverName
                      .trim()
                      .split(/\s+/)
                      .slice(-2)
                      .map((name) => name.charAt(0))
                      .join('')
                      .toUpperCase()}
                  </Text>
                </View>
              )}
              <View className="flex-1">
                <Text className="font-bold text-ink">{e.driverName}</Text>
                {e.vehicleModel && (
                  <Text className="text-xs text-muted">Xe dự kiến · {e.vehicleModel}</Text>
                )}
              </View>
            </View>
          )}
          <View>
            {[e.scope.pickupLabel, e.scope.dropoffLabel].map((place, index) => (
              <View key={index} className="flex-row items-start gap-2">
                <RouteConnector continues={index === 0} />
                <Text
                  className={
                    index === 0
                      ? 'flex-1 pb-2 text-sm font-semibold text-ink'
                      : 'flex-1 text-sm text-ink'
                  }
                >
                  {place}
                </Text>
              </View>
            ))}
          </View>
          {schedule.data && (
            <Text className="text-xs text-muted">
              Tài xế chạy{' '}
              {schedule.data.recurringSchedule.template.weekdays
                .map((day) => recurringWeekdays[day])
                .join(' · ')}
              {' · Xuất phát '}
              {schedule.data.recurringSchedule.template.localTime}
            </Text>
          )}
          <Text className="text-xs font-semibold text-muted">Ngày bạn đã chọn</Text>
          <View className="flex-row flex-wrap gap-1.5">
            {e.scope.weekdays.map((day) => (
              <Text
                key={day}
                className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700"
              >
                {recurringWeekdays[day]}
              </Text>
            ))}
          </View>
          <Text className="text-xs text-muted">
            {e.mode === 'AUTO_BOOK' ? 'Tự động đặt chỗ' : 'Nhắc tôi xác nhận'} ·{' '}
            {e.scope.seatsBooked} chỗ
          </Text>
        </View>
        {pending && (
          <Text className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Đã gửi yêu cầu. Bạn chưa có đặt chỗ từ đăng ký này.
          </Text>
        )}
        <RecurringActionFeedback {...r.action} onRetry={r.retry} />
        {mine && e.status === 'NEEDS_CONSENT' && (
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            className="min-h-11 p-3"
            onPress={() => setRenewing((value) => !value)}
          >
            <Text>Xem lại phạm vi đăng ký</Text>
          </Pressable>
        )}
        {renewing && schedule.error && (
          <Text>Không tải được mẫu lịch. Vui lòng mở lại để thử.</Text>
        )}
        {renewing && schedule.data && (
          <RecurringEnrollmentForm
            availableWeekdays={schedule.data.recurringSchedule.template.weekdays}
            busy={busy}
            initialScope={{
              ...e.scope,
              weekdays: e.scope.weekdays.filter((day) =>
                schedule.data!.recurringSchedule.template.weekdays.includes(day),
              ),
            }}
            renewal
            onSubmit={async ({ scope }) => {
              const result = await r.action.run(
                RENEW_RECURRING_CONSENT,
                'renewRecurringEnrollmentConsent',
                { enrollmentId: id, expectedVersion: e.version, scope },
              );
              if (result) {
                setRenewing(false);
                await r.refresh();
              }
            }}
          />
        )}
        <View className="gap-3">
          {mine && e.status === 'APPROVED' && (
            <>
              <View className="gap-2 rounded-2xl bg-white p-4">
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: showModes }}
                  onPress={() => setShowModes((value) => !value)}
                  className="min-h-11 flex-row items-center justify-between gap-2"
                >
                  <View className="flex-1">
                    <Text className="font-semibold text-ink">Khi có chuyến mới</Text>
                    <Text className="text-xs text-muted">
                      {e.mode === 'AUTO_BOOK' ? 'Tự động đặt chỗ' : 'Nhắc tôi xác nhận'}
                    </Text>
                  </View>
                  {showModes ? (
                    <ChevronUp size={16} color={colors.primary} />
                  ) : (
                    <ChevronDown size={16} color={colors.primary} />
                  )}
                </Pressable>
                {showModes &&
                  (['REMIND_TO_BOOK', 'AUTO_BOOK'] as const).map((mode) => (
                    <Pressable
                      key={mode}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: e.mode === mode, disabled: busy }}
                      disabled={busy || e.mode === mode}
                      className={`min-h-11 rounded-xl border p-3 ${e.mode === mode ? 'border-brand-700 bg-brand-50' : 'border-gray-200'}`}
                      onPress={() => void r.mode(mode)}
                    >
                      <Text className="font-semibold text-ink">
                        {e.mode === mode ? '✓  ' : ''}
                        {mode === 'AUTO_BOOK' ? 'Tự động đặt chỗ' : 'Nhắc tôi xác nhận'}
                      </Text>
                      <Text className="text-xs text-muted">
                        {mode === 'AUTO_BOOK'
                          ? 'Tự đặt khi đúng lịch và còn chỗ.'
                          : 'Bạn tự xác nhận từng lời mời.'}
                      </Text>
                    </Pressable>
                  ))}
              </View>
            </>
          )}
        </View>
        {showDates && <Text className="mt-2 font-bold text-ink">Chuyến sắp tới</Text>}
        {mine && (e.retainedUpcomingDates?.length ?? 0) > 0 && (
          <Cancellation enrollmentId={id} disabled={busy} refresh={r.refresh} />
        )}
        {showDates && dates?.length === 0 && (
          <View className="items-center gap-1 rounded-xl border border-gray-100 bg-white px-4 py-3">
            <CalendarDays size={18} color={colors.primary} />
            <Text className="font-semibold text-ink">Chưa có chuyến</Text>
            <Text className="text-center text-sm text-muted">
              {e.status === 'PENDING_APPROVAL'
                ? 'Các chuyến phù hợp sẽ hiện sau khi tài xế duyệt và đăng lịch mới.'
                : 'Các chuyến theo đăng ký này sẽ hiện ở đây.'}
            </Text>
          </View>
        )}
        {r.dates.error && <Text>Không tải được các ngày. Quay lại màn hình để thử lại.</Text>}
        {r.dates.data?.recurringEnrollmentOccurrences.items.map((date) => (
          <View key={date.id} className="bg-white p-4 rounded-xl gap-2">
            <Text>
              {recurringLocalDate(date.localDate)} · {recurringDateState(date.state)}
            </Text>
            {date.plannedDropoffTime && (
              <Text className="text-xs text-muted">
                Trả dự kiến {formatVietnamTimestamp(date.plannedDropoffTime)}
              </Text>
            )}
            {date.reasonCode && <Text>{recurringReason(date.reasonCode)}</Text>}
            {date.priorityUntil && (
              <Text>Ưu tiên đến {formatVietnamTimestamp(date.priorityUntil)}</Text>
            )}
            {date.bookingId && (
              <Pressable
                accessibilityRole="button"
                className="min-h-11 justify-center"
                onPress={() =>
                  router.push({ pathname: '/booking/[id]', params: { id: date.bookingId! } })
                }
              >
                <Text>Xem đặt chỗ</Text>
              </Pressable>
            )}
            {mine &&
              date.state === 'INVITED' &&
              !date.releasedAt &&
              date.priorityUntil &&
              Date.parse(date.priorityUntil) > now && (
                <View className="flex-row flex-wrap gap-3">
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    className="min-h-11 justify-center"
                    onPress={() => void r.invitation(date.occurrenceId, true)}
                  >
                    <Text>Xác nhận đặt {date.seatsBooked} chỗ</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    className="min-h-11 justify-center"
                    onPress={() => void r.invitation(date.occurrenceId, false)}
                  >
                    <Text>Bỏ qua lời mời</Text>
                  </Pressable>
                </View>
              )}
          </View>
        ))}
      </ScrollView>
    </RecurringPage>
  );
}

function Cancellation({
  enrollmentId,
  disabled,
  refresh,
}: {
  enrollmentId: string;
  disabled: boolean;
  refresh: () => Promise<void>;
}) {
  const [prepare, { loading, error }] = useMutation<{
    prepareRecurringCancellation: RecurringCancellationPreview;
  }>(PREPARE_RECURRING_CANCELLATION, { fetchPolicy: 'no-cache' });
  const [preview, setPreview] = useState<RecurringCancellationPreview | null>(null);
  const [result, setResult] = useState<RecurringCancellationResult | null>(null);
  const action = useRecurringAction('cancel:' + enrollmentId);
  async function receive(value: RecurringCancellationResult | null) {
    if (!value) return;
    setResult(value);
    await refresh();
  }
  return (
    <View className="gap-2">
      {!preview && (
        <Pressable
          accessibilityRole="button"
          disabled={disabled || loading}
          className="min-h-11 p-3 border rounded-xl"
          onPress={() =>
            void prepare({ variables: { enrollmentId } })
              .then((response) => {
                if (response.data?.prepareRecurringCancellation)
                  setPreview(response.data.prepareRecurringCancellation);
              })
              .catch(() => {})
          }
        >
          <Text>{loading ? 'Đang tải đặt chỗ…' : 'Xem và chọn đặt chỗ cần hủy'}</Text>
        </Pressable>
      )}
      {error && <Text accessibilityRole="alert">Không tải được danh sách hủy. Hãy thử lại.</Text>}
      {preview && (
        <RecurringCancellationReview
          preview={preview}
          result={result}
          busy={disabled || action.busy || action.uncertain}
          onSubmit={async (bookingIds) =>
            receive(
              await action.run<RecurringCancellationResult>(
                CANCEL_RECURRING_BOOKINGS,
                'cancelRecurringBookings',
                { enrollmentId, bookingIds, previewToken: preview.previewToken },
              ),
            )
          }
        />
      )}
      <RecurringActionFeedback
        {...action}
        onRetry={async () => receive(await action.retry<RecurringCancellationResult>())}
      />
    </View>
  );
}
