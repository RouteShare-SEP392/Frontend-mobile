import { useLayoutEffect, useRef, useState } from 'react';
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
export function useRecurringTrips(templateId: string, expectedVersion?: number) {
  const query = useQuery<{ previewRecurringBatch: BatchPreview }>(PREVIEW_RECURRING_BATCH, {
    variables: { templateId },
    skip: !templateId,
    fetchPolicy: 'network-only',
  });
  const [publish, { loading }] = useMutation<{ publishRecurringBatch: BatchResult }>(
    PUBLISH_RECURRING_BATCH,
  );
  const scope = `${templateId}:${expectedVersion ?? ''}`;
  type ScopedState = {
    scope: string;
    selected: string[] | null;
    result: BatchResult | null;
    error: string | null;
  };
  const empty: ScopedState = { scope, selected: null, result: null, error: null };
  const [state, setState] = useState<ScopedState>(empty);
  const { selected, result, error } = state.scope === scope ? state : empty;
  const operation = useRef<RecurringOperation | null>(null);
  const busy = useRef(false);
  const activeScope = useRef(scope);
  useLayoutEffect(() => {
    activeScope.current = scope;
    operation.current = null;
    busy.current = false;
  }, [scope]);
  const update = (patch: Partial<Omit<ScopedState, 'scope'>>) =>
    setState((previous) =>
      activeScope.current === scope
        ? { ...(previous.scope === scope ? previous : empty), ...patch }
        : previous,
    );
  const setResult = (value: BatchResult | null) => update({ result: value });
  const setError = (value: string | null) => update({ error: value });
  const candidate = query.data?.previewRecurringBatch;
  const preview =
    candidate?.template.id === templateId &&
    (expectedVersion === undefined || candidate.template.version === expectedVersion)
      ? candidate
      : undefined;
  const dates = preview
    ? recurringSelection(preview.dates, selected ?? preview.dates.map((row) => row.localDate))
    : [];
  const toggle = (date: string) => {
    setState((previous) => {
      if (activeScope.current !== scope) return previous;
      const currentState = previous.scope === scope ? previous : empty;
      const current = currentState.selected ?? dates;
      return {
        ...currentState,
        selected: current.includes(date) ? current.filter((d) => d !== date) : [...current, date],
      };
    });
  };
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
      if (activeScope.current !== scope) return;
      setResult(response.data.publishRecurringBatch);
      if (response.data.publishRecurringBatch.state !== 'PUBLISHED') await query.refetch();
    } catch {
      if (activeScope.current !== scope) return;
      setError(
        'Chưa xác nhận được kết quả. Thử lại sẽ dùng cùng yêu cầu, không đăng trùng chuyến.',
      );
    } finally {
      if (activeScope.current === scope) busy.current = false;
    }
  };
  return {
    preview,
    dates,
    toggle,
    confirm,
    result,
    error,
    publishing: loading,
    loading: loading || query.loading,
    loadError: query.error,
    refresh: () => query.refetch(),
  };
}
