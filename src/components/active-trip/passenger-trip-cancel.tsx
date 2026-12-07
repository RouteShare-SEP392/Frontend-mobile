import React, { useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useMutation } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import { BookingCancelModal } from '@/components/booking/booking-cancel-modal';
import { Button } from '@/components/ui/button';
import { CANCEL_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutations';
import { clearBoardingCodes } from '@/lib/boarding-code-cache';
import type { BookingApi } from '@/types/booking-api';

export function PassengerTripCancel({
  bookingId,
  userId,
  onRefresh,
}: {
  bookingId: string;
  userId: string;
  onRefresh: () => Promise<unknown>;
}) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [cancelBooking, { loading }] = useMutation<{ cancelBooking: BookingApi }>(
    CANCEL_BOOKING_MUTATION,
  );
  const inFlight = useRef(false);

  const confirm = async (reason: string) => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const { data } = await cancelBooking({
        variables: { id: bookingId, explanation: reason.trim() || undefined },
      });
      if (data?.cancelBooking?.id !== bookingId || data.cancelBooking.status !== 'CANCELLED') {
        throw new Error('Cancellation not confirmed');
      }
    } catch {
      Alert.alert('Chưa xác nhận được việc hủy', 'Vui lòng kiểm tra lại trạng thái đặt chỗ.');
      void onRefresh().catch(() => {});
      return;
    } finally {
      inFlight.current = false;
    }

    void clearBoardingCodes(userId, bookingId);
    setShowConfirm(false);
    router.replace({ pathname: '/booking/[id]', params: { id: bookingId } });
  };

  return (
    <>
      <Button variant="outline" className="mt-3" onPress={() => setShowConfirm(true)}>
        Hủy chuyến
      </Button>
      {showConfirm && (
        <BookingCancelModal
          busy={loading}
          onClose={() => setShowConfirm(false)}
          onConfirm={confirm}
        />
      )}
    </>
  );
}
