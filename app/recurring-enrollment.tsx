import { BookingIncidentAction } from '@/features/booking-chat/booking-incident-action';
import { EnrollmentChatLink } from '@/features/booking-chat/booking-chat-link';
import { RecurringWeekdayChips } from '@/components/recurring/recurring-weekday-chips';
import { RouteConnector } from '@/components/recurring/route-connector';
import { EnrollmentStatusBadge } from '@/components/recurring/enrollment-status-badge';
import {
  CalendarDays,
  Ellipsis,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleX,
  Repeat2,
} from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { Alert, Image, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { RecurringPage } from '@/components/recurring/recurring-page';
import { RecurringActionFeedback } from '@/components/recurring/recurring-action-feedback';
import { useRecurringRefresh } from '@/hooks/use-recurring-refresh';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  RENEW_RECURRING_CONSENT,
  UPDATE_RECURRING_WEEKDAYS,
} from '@/graphql/recurring/recurring-enrollments';
import { RecurringEnrollmentForm } from '@/components/recurring/recurring-enrollment-form';
import { useAuth } from '@/context/auth.context';
import {
  useCancelRecurringBooking,
  useRecurringEnrollment,
  useRecurringSchedule,
} from '@/hooks/use-recurring-enrollment';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import {
  recurringDateState,
  recurringWeekdays,
  recurringLocalDate,
  recurringReason,
} from '@/lib/recurring-enrollment-labels';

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
  const [weekdayDraft, setWeekdayDraft] = useState<number[] | null>(null);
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
  const schedule = useRecurringSchedule(e?.templateId);
  if (r.query.error || !e) {
    return (
      <RecurringPage title="Đăng ký định kỳ">
        <Pressable accessibilityRole="button" className="p-4" onPress={() => void r.refresh()}>
          <Text>{r.query.loading ? 'Đang tải…' : 'Không tải được đăng ký. Thử lại'}</Text>
        </Pressable>
      </RecurringPage>
    );
  }

  const mine = e.passengerId === actorId;
  const pending = e.status === 'PENDING_APPROVAL';
  const showDates = !pending || Boolean(dates?.length);
  const busy = r.action.busy || r.action.uncertain;

  return (
    <RecurringPage title="Đăng ký định kỳ">
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View className="gap-3 rounded-2xl border border-gray-100 bg-surface p-4">
          <View className="flex-row items-start gap-2">
            <View className="flex-1 flex-row flex-wrap items-center gap-2">
              <View className="flex-row items-center gap-1.5 rounded-full bg-indigo-50 px-2 py-1">
                <Repeat2 size={12} color={colors.recurring} />
                <Text className="text-xs font-semibold text-indigo-700">Hằng tuần</Text>
              </View>
              <EnrollmentStatusBadge enrollment={e} />
            </View>
            {mine && e.status === 'APPROVED' && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tùy chọn đăng ký"
                disabled={busy}
                className="h-11 w-11 items-center justify-center"
                onPress={() =>
                  Alert.alert('Lịch định kỳ', undefined, [
                    { text: 'Đóng', style: 'cancel' },
                    {
                      text: 'Cập nhật đăng ký định kỳ',
                      onPress: () => setWeekdayDraft(e.pendingWeekdays ?? e.scope.weekdays),
                    },
                    {
                      text: 'Dừng đăng ký định kỳ',
                      style: 'destructive',
                      onPress: () =>
                        Alert.alert(
                          'Dừng đăng ký định kỳ?',
                          'Các đặt chỗ đã tạo từ lịch này vẫn được giữ.',
                          [
                            { text: 'Quay lại', style: 'cancel' },
                            {
                              text: 'Dừng đăng ký',
                              style: 'destructive',
                              onPress: () => void r.stop(),
                            },
                          ],
                        ),
                    },
                  ])
                }
              >
                <Ellipsis size={20} color={colors.primary} />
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
            {[
              { label: 'Đón', place: e.scope.pickupLabel, time: e.scope.pickupWindowStart },
              {
                label: 'Trả',
                place: e.scope.dropoffLabel,
                time: e.nextBookedDropoffAt
                  ? formatVietnamTimestamp(e.nextBookedDropoffAt).split(' ')[0]
                  : null,
              },
            ].map(({ label, place, time }, index) => (
              <View key={label} className="flex-row items-start gap-2">
                <View style={{ width: 56, flexShrink: 0 }}>
                  {time && <Text className="text-sm font-bold text-ink">{time}</Text>}
                  {index === 1 && time && <Text className="text-xs text-muted">Dự kiến</Text>}
                  {index === 0 && e.scope.pickupWindowEnd !== time && (
                    <Text className="text-xs text-muted">đến {e.scope.pickupWindowEnd}</Text>
                  )}
                </View>
                <RouteConnector continues={index === 0} />
                <View className={index === 0 ? 'flex-1 pb-2' : 'flex-1'}>
                  <Text className="text-xs text-muted">{label}</Text>
                  <Text className="text-sm font-semibold text-ink">{place}</Text>
                </View>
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
          <RecurringWeekdayChips weekdays={e.scope.weekdays} />
          {e.status === 'APPROVED' && e.pendingWeekdays && (
            <View className="gap-2">
              <Text className="text-xs text-amber-900">Chờ duyệt lịch mới</Text>
              <RecurringWeekdayChips weekdays={e.pendingWeekdays} />
            </View>
          )}
          {weekdayDraft && e.status === 'APPROVED' && (
            <Modal
              transparent
              animationType="slide"
              onRequestClose={() => {
                if (!busy) setWeekdayDraft(null);
              }}
            >
              <View className="flex-1 justify-end bg-ink/40">
                <View className="gap-3 rounded-t-3xl bg-surface p-5 pb-10">
                  <Text className="font-semibold">Chọn thứ tài xế đang chạy</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {schedule.data?.recurringSchedule.template.weekdays.map((day) => (
                      <Pressable
                        key={day}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: weekdayDraft.includes(day) }}
                        className={
                          weekdayDraft.includes(day)
                            ? 'min-h-11 justify-center rounded-xl border border-brand-700 bg-brand-50 px-3'
                            : 'min-h-11 justify-center rounded-xl border border-gray-200 px-3'
                        }
                        disabled={busy}
                        onPress={() =>
                          setWeekdayDraft(
                            weekdayDraft.includes(day)
                              ? weekdayDraft.filter((d) => d !== day)
                              : [...weekdayDraft, day],
                          )
                        }
                      >
                        <Text>{recurringWeekdays[day]}</Text>
                      </Pressable>
                    ))}
                  </View>
                  {!weekdayDraft.length && (
                    <Text>Để bỏ tất cả các thứ, chọn Dừng đăng ký định kỳ.</Text>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy || !weekdayDraft.length || !schedule.data}
                    onPress={async () => {
                      const result = await r.action.run(
                        UPDATE_RECURRING_WEEKDAYS,
                        'updateRecurringWeekdays',
                        { enrollmentId: id, expectedVersion: e.version, weekdays: weekdayDraft },
                      );
                      if (result) {
                        setWeekdayDraft(null);
                        await r.refresh();
                      }
                    }}
                  >
                    <Text className="font-semibold text-brand-700">Gửi yêu cầu cập nhật</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={() => setWeekdayDraft(null)}
                  >
                    <Text>Đóng</Text>
                  </Pressable>
                </View>
              </View>
            </Modal>
          )}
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
        {(e.status === 'APPROVED' || e.status === 'STOPPED' || e.status === 'NEEDS_CONSENT') && (
          <>
            <EnrollmentChatLink enrollmentId={id} />
            <BookingIncidentAction bookingId={id} enrollment />
          </>
        )}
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
              <View className="gap-2 rounded-2xl bg-surface p-4">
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
        {showDates && dates?.length === 0 && (
          <View className="items-center gap-1 rounded-xl border border-gray-100 bg-surface px-4 py-3">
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
          <View
            key={date.id}
            className={`relative gap-2 rounded-2xl border border-gray-100 bg-surface p-4 ${date.bookingId ? 'pr-14' : ''}`}
          >
            <View className="flex-row items-start justify-between gap-2">
              <View className="flex-1 gap-1">
                <Text className="font-bold text-ink">{recurringLocalDate(date.localDate)}</Text>
                <Text className="self-start rounded-full bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700">
                  {recurringDateState(date.state)}
                </Text>
              </View>
            </View>
            {mine &&
              date.bookingId &&
              (date.bookingStatus === 'CONFIRMED' || date.bookingStatus === 'PENDING') &&
              Date.parse(date.plannedPickupTime ?? '') > now && (
                <View style={{ position: 'absolute', top: 0, right: 0, zIndex: 1 }}>
                  <Cancellation bookingId={date.bookingId} disabled={busy} refresh={r.refresh} />
                </View>
              )}
            {date.plannedDropoffTime && (
              <Text className="text-xs text-muted">
                Trả dự kiến {formatVietnamTimestamp(date.plannedDropoffTime)}
              </Text>
            )}
            {date.reasonCode && <Text>{recurringReason(date.reasonCode)}</Text>}
            {date.state === 'INVITED' &&
              !date.releasedAt &&
              date.priorityUntil &&
              Date.parse(date.priorityUntil) > now && (
                <Text>Ưu tiên đến {formatVietnamTimestamp(date.priorityUntil)}</Text>
              )}
            {date.bookingId && (
              <View
                pointerEvents="box-none"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  bottom: 0,
                  justifyContent: 'center',
                }}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Xem đặt chỗ"
                  className="h-11 w-11 items-center justify-center"

                  onPress={() =>
                    router.push({ pathname: '/booking/[id]', params: { id: date.bookingId! } })
                  }
                >
                  <ChevronRight size={20} color={colors.primary} />
                </Pressable>
              </View>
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
  bookingId,
  disabled,
  refresh,
}: {
  bookingId: string;
  disabled: boolean;
  refresh: () => Promise<void>;
}) {
  const { cancel: cancelBooking, loading } = useCancelRecurringBooking();

  async function cancel() {
    try {
      await cancelBooking(bookingId);
    } catch {
      Alert.alert('Không thể hủy đặt chỗ', 'Vui lòng xem lại trạng thái đặt chỗ.');
    }
    await refresh().catch(() => {});
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Hủy đặt chỗ"
      disabled={disabled || loading}
      className="h-11 w-11 items-center justify-center "
      onPress={() =>
        Alert.alert('Hủy đặt chỗ?', 'Bạn sẽ hủy đặt chỗ của chuyến này.', [
          { text: 'Quay lại', style: 'cancel' },
          { text: 'Hủy đặt chỗ', style: 'destructive', onPress: () => void cancel() },
        ])
      }
    >
      <CircleX size={15} color={colors.dangerStrong} />
    </Pressable>
  );
}
