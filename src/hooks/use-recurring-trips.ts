import { useRef, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { randomUUID } from 'expo-crypto';
import {
  PREVIEW_RECURRING_BATCH,
  PUBLISH_RECURRING_BATCH,
  type BatchPreview,
  type BatchResult,
} from '@/graphql/recurring/recurring-trips';
import {
  recurringRequest,
  recurringSelection,
  type RecurringOperation,
} from '@/lib/recurring-trip-selection';
export function useRecurringTrips(templateId: string) {
  const query = useQuery<{ previewRecurringBatch: BatchPreview }>(PREVIEW_RECURRING_BATCH, {
    variables: { templateId },
    skip: !templateId,
    fetchPolicy: 'network-only',
  });
  const [publish, { loading }] = useMutation<{ publishRecurringBatch: BatchResult }>(
    PUBLISH_RECURRING_BATCH,
  );
  const [selected, setSelected] = useState<string[] | null>(null);
  const [result, setResult] = useState<BatchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const operation = useRef<RecurringOperation | null>(null);
  const busy = useRef(false);
  const preview = query.data?.previewRecurringBatch;
  const dates = preview
    ? recurringSelection(preview.dates, selected ?? preview.dates.map((row) => row.localDate))
    : [];
  const toggle = (date: string) =>
    setSelected((previous) => {
      const current = previous ?? dates;
      return current.includes(date) ? current.filter((d) => d !== date) : [...current, date];
    });
  const confirm = async () => {
    if (busy.current || !preview || !dates.length || result?.state === 'PUBLISHED') return;
    busy.current = true;
    setError(null);
    operation.current = recurringRequest(
      operation.current,
      templateId,
      preview.template.version,
      dates,
      randomUUID,
    );
    try {
      const response = await publish({
        variables: {
          input: {
            templateId,
            expectedVersion: preview.template.version,
            clientRequestId: operation.current.key,
            dates,
          },
        },
      });
      if (!response.data) throw new Error();
      setResult(response.data.publishRecurringBatch);
      if (response.data.publishRecurringBatch.state !== 'PUBLISHED') await query.refetch();
    } catch {
      setError(
        'Chưa xác nhận được kết quả. Thử lại sẽ dùng cùng yêu cầu, không đăng trùng chuyến.',
      );
    } finally {
      busy.current = false;
    }
  };
  return {
    preview,
    dates,
    toggle,
    confirm,
    result,
    error,
    loading: loading || query.loading,
    loadError: query.error,
    refresh: () => query.refetch(),
  };
}
