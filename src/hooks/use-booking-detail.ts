import { useCallback, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { BookingStatus } from '@/types';
import { useBooking, useBookingsStore } from '@/stores/use-bookings-store';
import { BOOKING_DETAIL_QUERY, MY_BOOKINGS_QUERY } from '@/graphql/queries/booking.queries';
import { CANCEL_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutations';
import { CREATE_REVIEW_MUTATION } from '@/graphql/mutations/review.mutations';

export function useBookingDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const isUuid = !!id && /^[0-9a-fA-F-]{36}$/.test(id);

  const { data: realBookingData, refetch } = useQuery<{ bookingDetail: any }>(
    BOOKING_DETAIL_QUERY,
    {
      variables: { id },
      skip: !isUuid,
      fetchPolicy: 'cache-and-network',
    },
  );

  const [createReviewMutation] = useMutation(CREATE_REVIEW_MUTATION);
  const [cancelBookingMutation] = useMutation(CANCEL_BOOKING_MUTATION);

  const mockBooking = useBooking(id);
  const cancelBooking = useBookingsStore((state) => state.cancelBooking);
  const rateBooking = useBookingsStore((state) => state.rateBooking);
  const [stars, setStars] = useState(0);

  const booking = useMemo(() => {
    const rawBooking = realBookingData?.bookingDetail;
    if (!rawBooking) return mockBooking;
    const driverName = rawBooking?.trip?.driver?.fullName || 'Tài xế';
    const driverInitials =
      driverName
        .split(' ')
        .map((p: string) => p[0])
        .slice(-2)
        .join('')
        .toUpperCase() || 'TX';

    return {
      id: rawBooking.id,
      tripCode: rawBooking.bookingCode,
      status: rawBooking.status,
      departureAt: rawBooking.trip.departureTime,
      originLabel:
        rawBooking.pickupStop?.stopName || rawBooking.pickupStop?.stopAddress || 'Điểm đón',
      destinationLabel:
        rawBooking.dropoffStop?.stopName || rawBooking.dropoffStop?.stopAddress || 'Điểm trả',
      pickupNote: rawBooking.trip.driverNotes,
      driver: {
        id: rawBooking.trip.driver?.id || '',
        name: driverName,
        initials: driverInitials,
        rating: 5.0,
        vehicleLabel: rawBooking.trip.vehicle
          ? `${rawBooking.trip.vehicle.make} ${rawBooking.trip.vehicle.model}`
          : 'Phương tiện',
        vehiclePlate: rawBooking.trip.vehicle?.plateNumber || '',
        phone: (rawBooking.trip.driver as any)?.phone || '',
      },
      seats: rawBooking.seatsBooked,
      totalPrice: Number(rawBooking.totalAmount ?? 0),
      conversationId: undefined,
      myRating: rawBooking.myRating ?? undefined,
      endedReason: rawBooking.cancellationReason,
    };
  }, [realBookingData, mockBooking]);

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
          onPress: async () => {
            if (isUuid && id) {
              try {
                await cancelBookingMutation({
                  variables: {
                    input: {
                      bookingId: id,
                    },
                  },
                });
                void refetch();
                router.back();
              } catch (err: unknown) {
                Alert.alert(
                  'Lỗi',
                  err instanceof Error ? err.message : 'Không thể hủy đặt chỗ lúc này.',
                );
              }
            } else {
              cancelBooking(booking.id);
              router.back();
            }
          },
        },
      ],
    );
  }, [booking, cancelBooking, router, isUuid, id, cancelBookingMutation, refetch]);

  const submitRating = useCallback(async () => {
    if (!booking || stars === 0) return;

    if (isUuid && id) {
      try {
        await createReviewMutation({
          variables: {
            input: {
              bookingId: id,
              rating: stars,
            },
          },
          refetchQueries: [{ query: MY_BOOKINGS_QUERY }],
        });
        Alert.alert('Cảm ơn bạn!', 'Đánh giá của bạn đã được ghi nhận trên hệ thống.');
        void refetch();
      } catch (err: unknown) {
        Alert.alert(
          'Lỗi',
          err instanceof Error ? err.message : 'Không thể gửi đánh giá. Vui lòng thử lại.',
        );
      }
    } else {
      rateBooking(booking.id, stars);
      Alert.alert('Cảm ơn bạn!', 'Đánh giá của bạn giúp cộng đồng đi chung an toàn hơn.');
    }
  }, [booking, stars, rateBooking, isUuid, id, createReviewMutation, refetch]);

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
