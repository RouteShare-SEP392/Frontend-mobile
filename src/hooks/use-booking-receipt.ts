import { useEffect, useRef, useState } from 'react';
import { useApolloClient } from '@apollo/client/react';
import { BOOKING_QUERY } from '@/graphql/queries/booking.queries';
import {
  CONFIRM_BOOKING_RECEIPT,
  REPORT_BOOKING_UNPAID,
} from '@/graphql/mutations/journey.mutations';
import type { BookingApi } from '@/types/booking-api';
import { CONFIRM_BOOKING_TRANSFER } from './use-direct-transfer';

export function useBookingReceipt(bookingId: string) {
  const client = useApolloClient();
  const lock = useRef(false),
    mounted = useRef(true);
  const [pending, setPending] = useState(false),
    [error, setError] = useState<string | null>(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const change = async (report: boolean, transfer = false) => {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    setError(null);
    try {
      let failure: unknown;
      try {
        await client.mutate({
          mutation: report
            ? REPORT_BOOKING_UNPAID
            : transfer
              ? CONFIRM_BOOKING_TRANSFER
              : CONFIRM_BOOKING_RECEIPT,
          variables: { bookingId },
        });
      } catch (cause) {
        failure = cause;
      }
      const state = await client.query<{ booking: BookingApi }>({
        query: BOOKING_QUERY,
        variables: { id: bookingId },
        fetchPolicy: 'network-only',
      });
      if (
        failure &&
        (report ||
          state.data?.booking.collectionState !== 'RECEIVED' ||
          (transfer && state.data?.booking.receiptMethod !== 'BANK_TRANSFER'))
      )
        throw failure;
      await client
        .refetchQueries({
          include: 'active',
          onQueryUpdated: (q) =>
            ['DriverTripBookings', 'DriverTripSummary', 'ActiveTrip'].includes(q.queryName ?? '')
              ? q.refetch()
              : false,
        })
        .catch(() => {});
    } catch (cause) {
      if (mounted.current) setError('Chưa kiểm tra được. Vui lòng thử lại.');
      throw cause;
    } finally {
      lock.current = false;
      if (mounted.current) setPending(false);
    }
  };
  return {
    confirm: () => change(false),
    confirmTransfer: () => change(false, true),
    reportUnpaid: () => change(true),
    pending,
    error,
  };
}
