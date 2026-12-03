import { useLayoutEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { randomUUID } from 'expo-crypto';
import { isDefinitiveTripRejection, publishTripError } from '@/lib/publish-trip-errors';
import { usePublishWallet } from '@/hooks/use-publish-wallet';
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
  const showWalletBlock = usePublishWallet();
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
    uncertain: boolean;
  };
  const empty: ScopedState = { scope, selected: null, result: null, error: null, uncertain: false };
  const [state, setState] = useState<ScopedState>(empty);
  const { selected, result, error, uncertain } = state.scope === scope ? state : empty;
  const operation = useRef<RecurringOperation | null>(null);
  const pending = useRef<{
    templateId: string;
    expectedVersion: number;
    clientRequestId: string;
    dates: string[];
  } | null>(null);
  const busy = useRef(false);
  const activeScope = useRef(scope);
  useLayoutEffect(() => {
    activeScope.current = scope;
    operation.current = null;
    pending.current = null;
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
    if (busy.current || uncertain) return;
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
    if (busy.current || result?.state === 'PUBLISHED') return;
    if (!pending.current && (!preview || !dates.length)) return;
    busy.current = true;
    setError(null);
    if (!pending.current && preview) {
      operation.current = recurringRequest(
        operation.current,
        templateId,
        preview.template.version,
        dates,
        randomUUID,
      );
      pending.current = {
        templateId,
        expectedVersion: preview.template.version,
        clientRequestId: operation.current.key,
        dates: [...dates],
      };
    }
    const input = pending.current!;
    try {
      const response = await publish({
        variables: {
          input,
        },
      });
      if (!response.data) throw new Error();
      if (activeScope.current !== scope) return;
      pending.current = null;
      update({ selected: [...input.dates], uncertain: false });
      setResult(response.data.publishRecurringBatch);
      if (response.data.publishRecurringBatch.state !== 'PUBLISHED') {
        const walletBlock = response.data.publishRecurringBatch.outcomes.find(
          (row) => row.reasonCode === 'DRIVER_FEE_BALANCE_EXHAUSTED',
        );
        if (walletBlock?.reason) showWalletBlock(walletBlock.reason);
        // Refresh failure is not an uncertain publication result: BLOCKED is authoritative.
        try {
          await query.refetch();
        } catch {
          /* The query exposes its own retry state. */
        }
      }
    } catch (error) {
      if (activeScope.current !== scope) return;
      if (isDefinitiveTripRejection(error)) {
        pending.current = null;
        update({ selected: [...input.dates], uncertain: false });
        setError(publishTripError(error).message);
        try {
          await query.refetch();
        } catch {
          /* Query owns its refresh error. */
        }
      } else {
        update({ uncertain: true });
        setError(
          'Chưa xác nhận được kết quả. Thử lại sẽ dùng cùng yêu cầu, không đăng trùng chuyến.',
        );
      }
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
    uncertain,
    publishing: loading,
    loading: loading || query.loading,
    loadError: query.error,
    refresh: () => query.refetch(),
  };
}
