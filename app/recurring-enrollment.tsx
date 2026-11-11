import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import {
  RECURRING_SCHEDULE,
  RENEW_RECURRING_CONSENT,
} from '@/graphql/recurring/recurring-enrollments';
import { RecurringEnrollmentForm } from '@/components/recurring/recurring-enrollment-form';
import type {
  RecurringCalendarPage,
} from '@/types/recurring-enrollment';
import { useAuth } from '@/context/auth.context';
import { useRecurringEnrollment } from '@/hooks/use-recurring-enrollment';
import { useRecurringRefresh } from '@/hooks/use-recurring-refresh';
import { RecurringPage } from '@/components/recurring/recurring-page';
import { RecurringActionFeedback } from '@/components/recurring/recurring-action-feedback';
import {
  enrollmentStatusLabel,
  recurringDateState,
  recurringLocalDate,
  recurringReason,
} from '@/lib/recurring-enrollment-labels';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';

export default function Screen() {
  const { enrollmentId } = useLocalSearchParams<{ enrollmentId: string }>();
  const { user } = useAuth();
  return (
    <RecurringPage title="Đăng ký định kỳ">
      {user && enrollmentId ? (
        <Details key={user.id + ':' + enrollmentId} id={enrollmentId} actorId={user.id} />
      ) : (
        <Text className="p-4">Đăng nhập để xem đăng ký.</Text>
      )}
    </RecurringPage>
  );
}

function Details({ id, actorId }: { id: string; actorId: string }) {
  const r = useRecurringEnrollment(id);
  const router = useRouter();
  const [from, setFrom] = useState('');
  const [through, setThrough] = useState('');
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
    skip: !e || !renewing,
    fetchPolicy: 'no-cache',
  });
  if (r.query.error || !e)
    return (
      <Pressable accessibilityRole="button" className="p-4" onPress={() => void r.refresh()}>
        <Text>{r.query.loading ? 'Đang tải…' : 'Không tải được đăng ký. Thử lại'}</Text>
      </Pressable>
    );
  const mine = e.passengerId === actorId;
  const busy = r.action.busy || r.action.uncertain;
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text className="font-bold">
        {e.scope.pickupLabel} → {e.scope.dropoffLabel}
      </Text>
      <Text>
        {enrollmentStatusLabel[e.status]} · {e.mode === 'AUTO_BOOK' ? 'Follow' : 'Nhắc sớm'}
      </Text>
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
      {renewing && schedule.error && <Text>Không tải được mẫu lịch. Vui lòng mở lại để thử.</Text>}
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
      {mine && e.status !== 'STOPPED' && e.status !== 'REJECTED' && (
        <>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            className="min-h-11 p-3 border rounded-xl"
            onPress={() =>
              Alert.alert(
                'Đổi chế độ định kỳ',
                e.mode === 'AUTO_BOOK'
                  ? 'Nhận lời nhắc để tự xác nhận từng ngày.'
                  : 'Cho phép tự đặt và xác nhận các chuyến mới đủ điều kiện.',
                [
                  { text: 'Quay lại', style: 'cancel' },
                  {
                    text: 'Xác nhận',
                    onPress: () =>
                      void r.mode(e.mode === 'AUTO_BOOK' ? 'REMIND_TO_BOOK' : 'AUTO_BOOK'),
                  },
                ],
              )
            }
          >
            <Text>{e.mode === 'AUTO_BOOK' ? 'Chuyển sang nhắc sớm' : 'Bật follow'}</Text>
          </Pressable>
          <Text>Bỏ qua ngày khởi hành (YYYY-MM-DD)</Text>
          <TextInput
            accessibilityLabel="Từ ngày"
            placeholder="Từ ngày"
            value={from}
            onChangeText={setFrom}
            editable={!busy}
            className="p-3 border rounded-xl"
          />
          <TextInput
            accessibilityLabel="Đến ngày"
            placeholder="Đến ngày"
            value={through}
            onChangeText={setThrough}
            editable={!busy}
            className="p-3 border rounded-xl"
          />
          <Pressable
            accessibilityRole="button"
            disabled={busy || !from}
            className="min-h-11 p-3 border rounded-xl"
            onPress={() => void r.skipDates(from.trim(), through.trim() || from.trim())}
          >
            <Text>Bỏ qua các ngày đã chọn</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            className="min-h-11 p-3 border rounded-xl"
            onPress={() =>
              Alert.alert('Dừng đăng ký định kỳ', 'Các đặt chỗ đã tạo vẫn được giữ.', [
                { text: 'Quay lại', style: 'cancel' },
                { text: 'Dừng đăng ký', onPress: () => void r.stop() },
              ])
            }
          >
            <Text>Dừng đăng ký, giữ đặt chỗ</Text>
          </Pressable>
        </>
      )}
      <Text className="font-bold">Theo ngày khởi hành</Text>
      {r.dates.error && <Text>Không tải được các ngày. Quay lại màn hình để thử lại.</Text>}
      {r.dates.data?.recurringEnrollmentOccurrences.items.map((date) => (
        <View key={date.id} className="bg-white p-4 rounded-xl gap-2">
          <Text>
            {recurringLocalDate(date.localDate)} · {recurringDateState(date.state)}
          </Text>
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
  );
}
