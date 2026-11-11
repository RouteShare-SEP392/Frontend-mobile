import { useQuery } from '@apollo/client/react';
import {
  RECURRING_ENROLLMENT,
  RECURRING_ENROLLMENT_DATES,
  RECURRING_EXCEPTIONS,
  ACCEPT_RECURRING_INVITATION,
  DECLINE_RECURRING_INVITATION,
  STOP_RECURRING_ENROLLMENT,
  CHANGE_RECURRING_MODE,
  SKIP_RECURRING_DATES,
} from '@/graphql/recurring/recurring-enrollments';
import type {
  RecurringEnrollment,
  RecurringEnrollmentDate,
  RecurringEnrollmentOutcome,
  EnrollmentMode,
} from '@/types/recurring-enrollment';
import type { CursorPage } from '@/types/booking-api';
import { useAuth } from '@/context/auth.context';
import { useRecurringAction } from './use-recurring-action';
export function useRecurringEnrollment(enrollmentId: string) {
  const { user } = useAuth(),
    variables = { enrollmentId },
    skip = !enrollmentId || !user?.id;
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
  const refresh = async () => {
    await Promise.allSettled([query.refetch(), dates.refetch(), exceptions.refetch()]);
  };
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
  return {
    enrollment,
    query,
    dates,
    exceptions,
    action,
    refresh,
    invitation,
    stop: () => change(STOP_RECURRING_ENROLLMENT, 'stopRecurringEnrollment'),
    mode: (mode: EnrollmentMode) =>
      change(CHANGE_RECURRING_MODE, 'updateRecurringEnrollmentMode', { mode }),
    skipDates: (fromLocalDate: string, throughLocalDate: string) =>
      change(SKIP_RECURRING_DATES, 'skipRecurringDates', { fromLocalDate, throughLocalDate }),
    retry: async () => {
      const result = await action.retry();
      if (result) await refresh();
      return result;
    },
  };
}
