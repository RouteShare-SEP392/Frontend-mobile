import { formatVietnamTimeHm } from '@/lib/trip-calendar';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { vehicleTypeLabel } from '@/components/common/vehicle-summary';
import { vehicleTile } from '@/lib/driver-kyc';
import { BookingIncidentAction } from '@/features/booking-chat/booking-incident-action';
import { EnrollmentChatLink } from '@/features/booking-chat/booking-chat-link';
import { RecurringWeekdayChips } from '@/components/recurring/recurring-weekday-chips';
import { RouteConnector } from '@/components/recurring/route-connector';
import { EnrollmentStatusBadge } from '@/components/recurring/enrollment-status-badge';
import { EnrollmentWeekdayRow } from '@/components/recurring/enrollment-weekday-row';
import {
  EnrollmentOccurrenceRow,
  isUpcomingOccurrence,
} from '@/components/recurring/enrollment-occurrence-row';
import {
  EnrollmentManageSection,
  EnrollmentModeSetting,
} from '@/components/recurring/enrollment-manage-section';
import { CalendarDays } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { Image, Modal, Pressable, ScrollView, Text, View } from 'react-native';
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
import { useRecurringEnrollment, useRecurringSchedule } from '@/hooks/use-recurring-enrollment';
import { recurringWeekdays } from '@/lib/recurring-enrollment-labels';

export default function Screen() {
  const { enrollmentId } = useLocalSearchParams<{ enrollmentId: string }>();
  const { user } = useAuth();
  return user && enrollmentId ? (
    <Details key={user.id + ':' + enrollmentId} id={enrollmentId} actorId={user.id} />
  ) : (
    <RecurringPage title="Đăng ký định kỳ" background="surface">
      <Text className="p-4">Đăng nhập để xem đăng ký.</Text>
    </RecurringPage>
  );
}

function Details({ id, actorId }: { id: string; actorId: string }) {
  const r = useRecurringEnrollment(id);
  const router = useRouter();
  const [failedAvatar, setFailedAvatar] = useState<string>();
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
      <RecurringPage title="Đăng ký định kỳ" background="surface">
        <Pressable accessibilityRole="button" className="p-4" onPress={() => void r.refresh()}>
          <Text>{r.query.loading ? 'Đang tải…' : 'Không tải được đăng ký. Thử lại'}</Text>
        </Pressable>
      </RecurringPage>
    );
  }

  const mine = e.passengerId === actorId;
  const pending = e.status === 'PENDING_APPROVAL';
  // Past dates stay out of "Chuyến sắp tới"; trip history keeps them.
  const upcoming = dates?.filter((date) => isUpcomingOccurrence(date, now));
  const showDates = !pending || Boolean(upcoming?.length);
  const driverTemplate = schedule.data?.recurringSchedule.template;
  const vehicleType = driverTemplate?.vehicleType;
  const vehicleLabel = vehicleTypeLabel(vehicleType);
  const showStatus = e.status !== 'APPROVED' || e.waitingForTrips;
  const hasDriverInfo = mine && Boolean(e.driverName);
  const canContact =
    e.status === 'APPROVED' || e.status === 'STOPPED' || e.status === 'NEEDS_CONSENT';
  const busy = r.action.busy || r.action.uncertain;

  return (
    <RecurringPage title="Đăng ký định kỳ" background="surface">
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
          {!hasDriverInfo && showStatus && <EnrollmentStatusBadge enrollment={e} />}
          {!(mine && e.driverName) && canContact && (
            <View className="items-end">
              <EnrollmentChatLink enrollmentId={id} />
            </View>
          )}
          {mine && e.driverName && (
            <View className="flex-row items-center gap-3 border-b border-border pb-3">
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
              <View className="min-w-0 flex-1 flex-row items-center gap-3">
                <View className="min-w-0 shrink">
                  <Text className="font-bold text-ink">{e.driverName}</Text>
                  {(e.vehicleModel || vehicleLabel) && (
                    <Text className="text-xs text-muted">
                      {[e.vehicleModel, vehicleLabel].filter(Boolean).join(' · ')}
                    </Text>
                  )}
                </View>
                {vehicleLabel && (
                  <View className="shrink-0">
                    <UberTileIcon name={vehicleTile(vehicleType)} size={45} fit />
                  </View>
                )}
              </View>
              {showStatus && (
                <View className="max-w-[35%]">
                  <EnrollmentStatusBadge enrollment={e} />
                </View>
              )}
              {canContact && <EnrollmentChatLink enrollmentId={id} />}
            </View>
          )}
          <View>
            {[
              { label: 'Đón', place: e.scope.pickupLabel, time: e.scope.pickupWindowStart },
              {
                label: 'Trả',
                place: e.scope.dropoffLabel,
                time: e.nextBookedDropoffAt ? formatVietnamTimeHm(e.nextBookedDropoffAt) : null,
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
          <Text className="text-xs text-muted">
            {driverTemplate ? `Tài xế xuất phát ${driverTemplate.localTime} · ` : ''}
            {e.scope.seatsBooked} chỗ
          </Text>
          <Text className="text-xs font-semibold text-muted">Lịch đi của bạn</Text>
          <EnrollmentWeekdayRow selected={e.scope.weekdays} driverDays={driverTemplate?.weekdays} />
          {e.status === 'APPROVED' && e.pendingWeekdays && (
            <View className="gap-2 rounded-xl bg-warning-soft p-3">
              <Text className="text-xs font-semibold text-warning-strong">
                Chờ tài xế duyệt lịch mới
              </Text>
              <EnrollmentWeekdayRow
                selected={e.pendingWeekdays}
                driverDays={driverTemplate?.weekdays}
              />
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
        {mine && e.status === 'APPROVED' && (
          <EnrollmentModeSetting mode={e.mode} busy={busy} onChange={(mode) => void r.mode(mode)} />
        )}
        {showDates && <Text className="mt-2 font-bold text-ink">Chuyến sắp tới</Text>}
        {showDates && upcoming?.length === 0 && (
          <View className="items-center gap-1 rounded-xl border border-border bg-surface px-4 py-3">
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
        {upcoming?.map((date) => (
          <EnrollmentOccurrenceRow
            key={date.id}
            date={date}
            mine={mine}
            busy={busy}
            now={now}
            refresh={r.refresh}
            onInvitation={(occurrenceId, accept) => void r.invitation(occurrenceId, accept)}
            onOpenBooking={(bookingId) =>
              router.push({ pathname: '/booking/[id]', params: { id: bookingId } })
            }
          />
        ))}
        {mine && e.status === 'APPROVED' && (
          <EnrollmentManageSection
            busy={busy}
            onChangeWeekdays={() => setWeekdayDraft(e.pendingWeekdays ?? e.scope.weekdays)}
            onStop={() => void r.stop()}
          />
        )}
        {canContact && <BookingIncidentAction bookingId={id} enrollment listRow />}
      </ScrollView>
    </RecurringPage>
  );
}
