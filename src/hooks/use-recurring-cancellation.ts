import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import {
  CANCEL_RECURRING_BOOKINGS,
  PREPARE_RECURRING_CANCELLATION,
} from '@/graphql/recurring/recurring-enrollments';
import { useRecurringAction } from '@/hooks/use-recurring-action';
import type {
  RecurringCancellationPreview,
  RecurringCancellationResult,
} from '@/types/recurring-enrollment';

/** Manages previewing and cancelling eligible bookings under a recurring enrollment. */
export function useRecurringCancellation(enrollmentId: string, refresh: () => Promise<void>) {
  const [prepare, { loading, error }] = useMutation<{
    prepareRecurringCancellation: RecurringCancellationPreview;
  }>(PREPARE_RECURRING_CANCELLATION, { fetchPolicy: 'no-cache' });
  const [preview, setPreview] = useState<RecurringCancellationPreview | null>(null);
  const [result, setResult] = useState<RecurringCancellationResult | null>(null);
  const action = useRecurringAction('cancel:' + enrollmentId);

  const receive = async (value: RecurringCancellationResult | null) => {
    if (!value) return;
    setResult(value);
    await refresh();
  };

  const loadPreview = () => {
    void prepare({ variables: { enrollmentId } })
      .then((response) => {
        if (response.data?.prepareRecurringCancellation) {
          setPreview(response.data.prepareRecurringCancellation);
        }
      })
      .catch(() => {});
  };

  const submitCancellation = async (bookingIds: string[]) => {
    if (!preview) return;
    await receive(
      await action.run<RecurringCancellationResult>(
        CANCEL_RECURRING_BOOKINGS,
        'cancelRecurringBookings',
        { enrollmentId, bookingIds, previewToken: preview.previewToken },
      ),
    );
  };

  const retryCancellation = async () => {
    await receive(await action.retry<RecurringCancellationResult>());
  };

  return {
    preview,
    result,
    loading,
    error,
    action,
    loadPreview,
    submitCancellation,
    retryCancellation,
  };
}
