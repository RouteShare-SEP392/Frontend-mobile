import { formatVietnamDisplayTimestamp, formatVietnamTimeHm } from '@/lib/trip-calendar';
import { Alert, Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Badge, type BadgeTone } from '@/components/ui/primitives';
import { useCancelRecurringBooking } from '@/hooks/use-recurring-enrollment';
import {
  recurringDateState,
  recurringLocalDate,
  recurringReason,
  recurringWeekdays,
} from '@/lib/recurring-enrollment-labels';
import type { RecurringEnrollmentDate } from '@/types/recurring-enrollment';

const STATE_TONE: Record<string, BadgeTone> = {
  BOOKED: 'success',
  INVITED: 'info',
  READY: 'neutral',
  SKIPPED: 'neutral',
  BLOCKED: 'warning',
  OBSOLETE: 'neutral',
};

/** A trip is upcoming until its pickup passes; one already under way stays listed. */
export function isUpcomingOccurrence(date: RecurringEnrollmentDate, now: number): boolean {
  if (date.tripStatus === 'IN_PROGRESS') return true;
  const at = Date.parse(date.plannedPickupTime ?? date.departureTime);
  return !Number.isFinite(at) || at > now;
}

/** "T7 · 21 Th11 2026" from the API's YYYY-MM-DD local date. */
function dayLabel(localDate: string): string {
  const date = recurringLocalDate(localDate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(localDate)) return date;
  return `${recurringWeekdays[new Date(`${localDate}T00:00:00Z`).getUTCDay()]} · ${date}`;
}

const time = (iso: string) => formatVietnamTimeHm(iso);

export function EnrollmentOccurrenceRow({
  date,
  mine,
  busy,
  now,
  onOpenBooking,
  onInvitation,
  refresh,
}: {
  date: RecurringEnrollmentDate;
  mine: boolean;
  busy: boolean;
  now: number;
  onOpenBooking: (bookingId: string) => void;
  onInvitation: (occurrenceId: string, accept: boolean) => void;
  refresh: () => Promise<void>;
}) {
  const { cancel, loading } = useCancelRecurringBooking();
  const invited =
    date.state === 'INVITED' &&
    !date.releasedAt &&
    !!date.priorityUntil &&
    Date.parse(date.priorityUntil) > now;
  const cancellable =
    mine &&
    !!date.bookingId &&
    (date.bookingStatus === 'CONFIRMED' || date.bookingStatus === 'PENDING') &&
    Date.parse(date.plannedPickupTime ?? '') > now;
  const times = [
    date.plannedPickupTime && `Đón ${time(date.plannedPickupTime)}`,
    date.plannedDropoffTime && `Trả dự kiến ${time(date.plannedDropoffTime)}`,
  ].filter(Boolean);

  const confirmCancel = (bookingId: string) =>
    Alert.alert('Hủy chuyến ngày này?', 'Chỉ hủy đặt chỗ của ngày này, lịch định kỳ vẫn giữ.', [
      { text: 'Quay lại', style: 'cancel' },
      {
        text: 'Hủy chuyến',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancel(bookingId);
          } catch {
            Alert.alert('Không thể hủy đặt chỗ', 'Vui lòng xem lại trạng thái đặt chỗ.');
          }
          await refresh().catch(() => {});
        },
      },
    ]);

  const summary = (
    <View className="flex-row items-center gap-2">
      <View className="flex-1 gap-1">
        <Text className="font-bold text-ink">{dayLabel(date.localDate)}</Text>
        {times.length > 0 && <Text className="text-sm text-muted">{times.join(' · ')}</Text>}
      </View>
      <Badge tone={STATE_TONE[date.state] ?? 'neutral'} label={recurringDateState(date.state)} />
      {date.bookingId && <Icon icon={ChevronRight} size="md" tone="primary" />}
    </View>
  );

  return (
    <View className="gap-2 rounded-2xl border border-border bg-surface p-4">
      {date.bookingId ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Xem đặt chỗ ${dayLabel(date.localDate)}`}
          className="min-h-11 justify-center"
          onPress={() => onOpenBooking(date.bookingId!)}
        >
          {({ pressed }) => <View className={pressed ? 'opacity-60' : ''}>{summary}</View>}
        </Pressable>
      ) : (
        summary
      )}
      {date.reasonCode && (
        <Text className="text-xs text-muted">{recurringReason(date.reasonCode)}</Text>
      )}
      {invited && (
        <>
          <Text className="text-xs text-muted">
            Ưu tiên đến {formatVietnamDisplayTimestamp(date.priorityUntil!)}
          </Text>
          {mine && (
            <View className="flex-row gap-2">
              <Button
                size="sm"
                className="flex-1"
                disabled={busy}
                onPress={() => onInvitation(date.occurrenceId, true)}
              >
                {`Xác nhận đặt ${date.seatsBooked} chỗ`}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                disabled={busy}
                onPress={() => onInvitation(date.occurrenceId, false)}
              >
                Bỏ qua lời mời
              </Button>
            </View>
          )}
        </>
      )}
      {cancellable && (
        <Pressable
          accessibilityRole="button"
          disabled={busy || loading}
          className="min-h-11 justify-center self-start"
          onPress={() => confirmCancel(date.bookingId!)}
        >
          <Text className="text-sm font-semibold text-danger-strong">Hủy chuyến ngày này</Text>
        </Pressable>
      )}
    </View>
  );
}
