import { useEffect, useRef, useState } from 'react';
import { useApolloClient, useQuery } from '@apollo/client/react';
import {
  EARLY_DROPOFF_QUOTE,
  type EarlyDropoffQuote,
} from '@/graphql/queries/early-dropoff.queries';
import {
  ACCEPT_EARLY_DROPOFF,
  COMPLETE_EARLY_DROPOFF,
  PROPOSE_EARLY_DROPOFF,
} from '@/graphql/mutations/journey.mutations';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import { journeyError } from '@/lib/journey-errors';
export function useEarlyDropoff({
  bookingId,
  isDriver,
  position,
  onChanged,
  onAccepted,
}: {
  bookingId: string;
  isDriver: boolean;
  position?: { latitude: number; longitude: number } | null;
  onChanged: () => Promise<unknown>;
  onAccepted: () => void;
}) {
  const client = useApolloClient(),
    visible = useScreenVisible(),
    mounted = useRef(true),
    lock = useRef(false);
  const [reason, setReason] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const q = useQuery<{ earlyDropoffQuote: EarlyDropoffQuote | null }>(EARLY_DROPOFF_QUOTE, {
    variables: { bookingId },
    skip: !visible,
    fetchPolicy: 'no-cache',
  });
  const quote = q.data?.earlyDropoffQuote;
  const propose = async () => {
    if (!position) throw new Error('Cần GPS mới để chọn điểm xuống.');
    await client.mutate({
      mutation: PROPOSE_EARLY_DROPOFF,
      variables: { bookingId, ...position, reason: reason.trim() || undefined },
    });
  };
  const run = async (requote = false) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      if (requote || !quote) await propose();
      else {
        await client.mutate({
          mutation: isDriver ? COMPLETE_EARLY_DROPOFF : ACCEPT_EARLY_DROPOFF,
          variables: { quoteId: quote.id, revision: quote.revision },
        });
        if (mounted.current) onAccepted();
      }
      await q.refetch();
      await onChanged();
    } catch (cause) {
      if (mounted.current) setError(journeyError(cause));
      if (visible) void q.refetch().catch(() => {});
    } finally {
      lock.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  return {
    quote,
    reason,
    setReason,
    busy,
    error,
    loading: q.loading,
    queryError: q.error,
    refresh: q.refetch,
    run: () => run(),
    refreshQuote: () => run(true),
    clearError: () => setError(null),
  };
}
