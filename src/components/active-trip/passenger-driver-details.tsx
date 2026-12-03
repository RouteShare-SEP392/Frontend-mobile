import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { Image, Text, View } from 'react-native';
import { BookingChatLink } from '@/features/booking-chat/booking-chat-link';
import type { BookingApi } from '@/types/booking-api';

const DRIVER_DETAILS = gql`
  query ActiveTripDriverDetails($id: ID!) {
    booking(id: $id) {
      id
      driverDisplayName
      driverAvatarUrl
      vehicleLabel
      vehiclePlate
    }
  }
`;

type DriverDetails = Pick<
  BookingApi,
  'id' | 'driverDisplayName' | 'driverAvatarUrl' | 'vehicleLabel' | 'vehiclePlate'
>;

export function PassengerDriverDetails({ bookingId }: { bookingId: string }) {
  const { data, loading } = useQuery<{ booking: DriverDetails }>(DRIVER_DETAILS, {
    variables: { id: bookingId },
    fetchPolicy: 'no-cache',
  });
  const booking = data?.booking?.id === bookingId ? data.booking : undefined;
  const vehicle = [booking?.vehicleLabel, booking?.vehiclePlate].filter(Boolean).join(' · ');
  return (
    <View className="flex-row items-center gap-3 border-b border-border pb-3">
      {!!booking?.driverAvatarUrl && (
        <Image source={{ uri: booking.driverAvatarUrl }} className="h-10 w-10 rounded-full" />
      )}
      <View className="min-w-0 flex-1 gap-1">
        <Text className="text-xs text-muted">Tài xế của bạn</Text>
        {!!booking?.driverDisplayName && (
          <Text className="font-semibold text-ink">{booking.driverDisplayName}</Text>
        )}
        <Text className="text-sm text-muted">
          {vehicle || (loading ? 'Đang tải thông tin xe…' : 'Chưa tải được thông tin xe.')}
        </Text>
      </View>
      <BookingChatLink
        bookingId={bookingId}
        label={
          booking?.driverDisplayName
            ? `Nhắn tin với ${booking.driverDisplayName}`
            : 'Nhắn tin với tài xế'
        }
        iconOnly
      />
    </View>
  );
}
