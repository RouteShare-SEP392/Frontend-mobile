import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useMutation, useQuery } from '@apollo/client/react';
import { CANCEL_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutations';
import {
  RECURRING_ENROLLMENT,
  RECURRING_ENROLLMENT_DATES,
  RECURRING_EXCEPTIONS,
  RECURRING_SCHEDULE,
  RENEW_RECURRING_CONSENT,
  ACCEPT_RECURRING_INVITATION,
  DECLINE_RECURRING_INVITATION,
  STOP_RECURRING_ENROLLMENT,
  CHANGE_RECURRING_MODE,
  SKIP_RECURRING_DATES,
} from '@/graphql/recurring/recurring-enrollments';
import type {
  RecurringCalendarPage,
  RecurringEnrollment,
  RecurringEnrollmentDate,
  RecurringEnrollmentOutcome,
  RecurringScope,
  EnrollmentMode,
} from '@/types/recurring-enrollment';
import type { CursorPage } from '@/types/booking-api';
import { useAuth } from '@/context/auth.context';
import { useRecurringAction } from './use-recurring-action';
import { useRecurringRefresh } from './use-recurring-refresh';

export function useRecurringEnrollment(enrollmentId: string) {
  const { user } = useAuth(),
    variables = { enrollmentId },
    skip = !enrollmentId || !user?.id;
  const [now, setNow] = useState(Date.now);
  const [renewing, setRenewing] = useState(false);

  const query = useQuery<{ recurringEnrollment: RecurringEnrollment }>(RECURRING_ENROLLMENT, {
    variables,
    skip,
    fetchPolicy: 'no-cache',
  });
  const dates = useQuery<{ recurringEnrollmentOccurrences: CursorPage<RecurringEnrollmentDate> }>(
    RECURRING_ENROLLMENT_DATES,
    { variables, skip, fetchPolicy: 'no-cache' },
  );
  const exceptions = useQuery<{
    recurringEnrollmentExceptions: {
      id: string;
      fromLocalDate: string;
      throughLocalDate: string;
      reason: string;
    }[];
  }>(RECURRING_EXCEPTIONS, { variables, skip, fetchPolicy: 'no-cache' });
  const action = useRecurringAction(enrollmentId),
    enrollment = query.data?.recurringEnrollment;

  const schedule = useQuery<{ recurringSchedule: RecurringCalendarPage }>(RECURRING_SCHEDULE, {
    variables: { templateId: enrollment?.templateId, first: 1 },
    skip: !enrollment || !renewing,
    fetchPolicy: 'no-cache',
  });

  const refresh = async () => {
    await Promise.allSettled([query.refetch(), dates.refetch(), exceptions.refetch()]);
  };

  const nextDeadline = dates.data?.recurringEnrollmentOccurrences.items.reduce((next, date) => {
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
    return refresh();
  });

  const mutationInput = () => ({ enrollmentId, expectedVersion: enrollment!.version });
  const change = async (
    document: Parameters<typeof action.run>[0],
    field: string,
    extra: object = {},
  ) => {
    if (!enrollment) return null;
    const result = await action.run<RecurringEnrollment>(document, field, {
      ...mutationInput(),
      ...extra,
    });
    if (result) await refresh();
    return result;
  };
  const invitation = async (occurrenceId: string, accept: boolean) => {
    if (!enrollment) return null;
    const result = await action.run<RecurringEnrollmentOutcome>(
      accept ? ACCEPT_RECURRING_INVITATION : DECLINE_RECURRING_INVITATION,
      accept ? 'acceptRecurringInvitation' : 'declineRecurringInvitation',
      { ...mutationInput(), occurrenceId },
    );
    if (result) await refresh();
    return result;
  };
  const renewConsent = async (scope: RecurringScope) => {
    if (!enrollment) return;
    const result = await action.run(RENEW_RECURRING_CONSENT, 'renewRecurringEnrollmentConsent', {
      enrollmentId,
      expectedVersion: enrollment.version,
      scope,
    });
    if (result) {
      setRenewing(false);
      await refresh();
    }
  };
  const stop = () => change(STOP_RECURRING_ENROLLMENT, 'stopRecurringEnrollment');
  const mode = (nextMode: EnrollmentMode) =>
    change(CHANGE_RECURRING_MODE, 'updateRecurringEnrollmentMode', { mode: nextMode });

  const confirmModeChange = () => {
    if (!enrollment) return;
    Alert.alert(
      'Đổi chế độ định kỳ',
      enrollment.mode === 'AUTO_BOOK'
        ? 'Nhận lời nhắc để tự xác nhận từng ngày.'
        : 'Cho phép tự đặt và xác nhận các chuyến mới đủ điều kiện.',
      [
        { text: 'Quay lại', style: 'cancel' },
        {
          text: 'Xác nhận',
          onPress: () =>
            void mode(enrollment.mode === 'AUTO_BOOK' ? 'REMIND_TO_BOOK' : 'AUTO_BOOK'),
        },
      ],
    );
  };

  const confirmStop = () => {
    Alert.alert('Dừng đăng ký định kỳ', 'Các đặt chỗ đã tạo vẫn được giữ.', [
      { text: 'Quay lại', style: 'cancel' },
      { text: 'Dừng đăng ký', onPress: () => void stop() },
    ]);
  };

  return {
    enrollment,
    query,
    dates,
    exceptions,
    schedule,
    action,
    now,
    renewing,
    setRenewing,
    refresh,
    invitation,
    renewConsent,
    confirmModeChange,
    confirmStop,
    stop,
    mode,
    skipDates: (fromLocalDate: string, throughLocalDate: string) =>
      change(SKIP_RECURRING_DATES, 'skipRecurringDates', { fromLocalDate, throughLocalDate }),
    retry: async () => {
      const result = await action.retry();
      if (result) await refresh();
      return result;
    },
  };
}

/** The template's weekday/time schedule, used to edit weekdays or renew consent. */
export function useRecurringSchedule(templateId: string | undefined) {
  return useQuery<{ recurringSchedule: RecurringCalendarPage }>(RECURRING_SCHEDULE, {
    variables: { templateId, first: 1 },
    skip: !templateId,
    fetchPolicy: 'no-cache',
  });
}

/** Cancels one booking created from a recurring enrollment. */
export function useCancelRecurringBooking() {
  const [cancelBooking, { loading }] = useMutation(CANCEL_BOOKING_MUTATION);
  return {
    loading,
    cancel: (bookingId: string) => cancelBooking({ variables: { id: bookingId } }),
  };
}
