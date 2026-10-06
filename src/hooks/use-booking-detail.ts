import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BookingStatus } from '@/types';
import { useBooking, useBookingsStore } from '@/stores/use-bookings-store';

export function useBookingDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const booking = useBooking(id);
  const cancelBooking = useBookingsStore((state) => state.cancelBooking);
  const rateBooking = useBookingsStore((state) => state.rateBooking);
  const [stars, setStars] = useState(0);

  const isActive =
    booking?.status === BookingStatus.PENDING || booking?.status === BookingStatus.CONFIRMED;
  const canRate = booking?.status === BookingStatus.COMPLETED && !booking.myRating;

  const goBack = useCallback(() => router.back(), [router]);

  const conversationId = booking?.conversationId;
  const openChat = useCallback(() => {
    if (conversationId) {
      router.push({ pathname: '/chat/[id]', params: { id: conversationId } });
    }
  }, [conversationId, router]);

  const confirmCancel = useCallback(() => {
    if (!booking) return;
    const isPending = booking.status === BookingStatus.PENDING;
    Alert.alert(
      isPending ? 'Hủy yêu cầu đặt chỗ?' : 'Hủy chuyến đi?',
      isPending
        ? 'Tài xế chưa duyệt, bạn có thể hủy mà không mất phí.'
        : 'Chuyến đã được tài xế xác nhận. Hủy sát giờ có thể ảnh hưởng đến đánh giá của bạn.',
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Hủy chuyến',
          style: 'destructive',
          onPress: () => {
            cancelBooking(booking.id);
            router.back();
          },
        },
      ],
    );
  }, [booking, cancelBooking, router]);

  const submitRating = useCallback(() => {
    if (!booking || stars === 0) return;
    rateBooking(booking.id, stars);
    Alert.alert('Cảm ơn bạn!', 'Đánh giá của bạn giúp cộng đồng đi chung an toàn hơn.');
  }, [booking, stars, rateBooking]);

  return {
    booking,
    isActive,
    canRate,
    stars,
    setStars,
    submitRating,
    goBack,
    openChat,
    confirmCancel,
  };
}
