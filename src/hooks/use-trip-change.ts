import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useMutation, useQuery } from '@apollo/client/react';
import { randomUUID } from 'expo-crypto';
import { useRouter } from 'expo-router';
import {
  CANCEL_DRIVER_TRIP,
  type TripChangeResult,
} from '@/graphql/mutations/trip-change.mutations';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { useDriverTripChange } from '@/hooks/use-driver-trip-change';
import { useTripEditWindow } from '@/hooks/use-trip-edit-window';
import type { TripDetail } from '@/types/trip-detail';

/** Manages trip detail loading, departure change validation/preview, and trip cancellation. */
export function useTripChange(tripId?: string) {
  const router = useRouter();
  const flow = useDriverTripChange();
  const { data, error, loading, refetch } = useQuery<{ tripDetail: TripDetail }>(
    TRIP_DETAIL_QUERY,
    { variables: { id: tripId }, skip: !tripId, fetchPolicy: 'network-only' },
  );
  const trip = data?.tripDetail;
  const editWindow = useTripEditWindow(trip);
  const [departure, setDeparture] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const seeded = useRef(false);
  const key = useRef<{ text: string; key: string } | null>(null);
  const cancelling = useRef(false);
  const [cancel, { loading: cancellingState }] = useMutation<{
    cancelDriverTrip: TripChangeResult;
  }>(CANCEL_DRIVER_TRIP);

  useEffect(() => {
    if (trip && !seeded.current) {
      setDeparture(
        new Date(Date.parse(trip.departureTime) + 7 * 3600000)
          .toISOString()
          .slice(0, 16)
          .replace('T', ' '),
      );
      seeded.current = true;
    }
  }, [trip]);

  useEffect(() => {
    if (flow.result && tripId) {
      router.replace({
        pathname: '/published-trip-detail',
        params: { id: flow.result.replacementTripId ?? tripId },
      });
    }
  }, [flow.result, router, tripId]);

  const submitDepartureChange = () => {
    if (!trip || !tripId) return;
    const value = new Date(departure.replace(' ', 'T') + ':00+07:00');
    if (
      !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(departure) ||
      !Number.isFinite(value.getTime()) ||
      new Date(value.getTime() + 7 * 3600000).toISOString().slice(0, 16).replace('T', ' ') !==
        departure
    ) {
      setMessage('Ngày giờ không hợp lệ.');
      return;
    }
    setMessage(null);
    void flow.requestPreview({
      tripId,
      expectedRevision: trip.revision,
      departureTime: value.toISOString(),
    });
  };

  const cancelTrip = async () => {
    if (!trip || !tripId || cancelling.current) return;
    if (!reason.trim()) {
      setMessage('Vui lòng nhập lý do hủy chuyến.');
      return;
    }
    cancelling.current = true;
    setMessage(null);
    const text = JSON.stringify([tripId, trip.revision, reason.trim()]);
    if (key.current?.text !== text) key.current = { text, key: randomUUID() };
    try {
      await cancel({
        variables: {
          input: {
            tripId,
            expectedRevision: trip.revision,
            clientRequestId: key.current.key,
            explanation: reason.trim(),
          },
        },
      });
      router.replace({ pathname: '/published-trip-detail', params: { id: tripId } });
    } catch {
      setMessage(
        'Không hủy được. Chuyến có thể đã đón khách hoặc đổi trạng thái. Tải lại để kiểm tra.',
      );
    } finally {
      cancelling.current = false;
    }
  };

  const confirmCancelTrip = () => {
    Alert.alert('Hủy chuyến?', 'Tất cả đặt chỗ hiện tại sẽ bị hủy và nhận thông báo.', [
      { text: 'Quay lại', style: 'cancel' },
      { text: 'Hủy chuyến', style: 'destructive', onPress: () => void cancelTrip() },
    ]);
  };

  return {
    trip,
    loading,
    error,
    refetch,
    flow,
    editWindow,
    departure,
    setDeparture,
    reason,
    setReason,
    message,
    cancellingState,
    submitDepartureChange,
    confirmCancelTrip,
  };
}
