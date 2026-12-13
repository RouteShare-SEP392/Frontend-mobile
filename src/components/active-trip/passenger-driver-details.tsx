import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { Text, View } from 'react-native';
import { VehicleCard } from '@/components/common/vehicle-summary';
import { Avatar } from '@/components/ui/primitives';
import { BookingChatLink } from '@/features/booking-chat/booking-chat-link';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';

const DRIVER_DETAILS = gql`
  query ActiveTripDriverDetails($bookingId: ID!, $tripId: ID!) {
    booking(id: $bookingId) {
      id
      driverDisplayName
      driverAvatarUrl
      vehicleLabel
      vehiclePlate
    }
    tripDetail(id: $tripId) {
      id
      driver {
        avatarUrl
        fullName
      }
      vehicle {
        photoUrl
        vehicleType
      }
    }
  }
`;

type DriverDetails = Pick<
  BookingApi,
  'id' | 'driverDisplayName' | 'driverAvatarUrl' | 'vehicleLabel' | 'vehiclePlate'
>;

type TripMedia = Pick<TripDetail, 'id'> & {
  driver: Pick<NonNullable<TripDetail['driver']>, 'avatarUrl' | 'fullName'> | null;
  vehicle: Pick<NonNullable<TripDetail['vehicle']>, 'photoUrl' | 'vehicleType'> | null;
};

export function PassengerDriverDetails({
  bookingId,
  tripId,
}: {
  bookingId: string;
  tripId: string;
}) {
  const { data, loading } = useQuery<{ booking: DriverDetails; tripDetail: TripMedia }>(
    DRIVER_DETAILS,
    {
      variables: { bookingId, tripId },
      fetchPolicy: 'no-cache',
      errorPolicy: 'all',
    },
  );
  const booking = data?.booking?.id === bookingId ? data.booking : undefined;
  const trip = data?.tripDetail?.id === tripId ? data.tripDetail : undefined;
  const name = booking?.driverDisplayName || trip?.driver?.fullName;
  const vehicle = [booking?.vehicleLabel, booking?.vehiclePlate].filter(Boolean).join(' · ');
  return (
    <View className="gap-2 border-b border-border pb-3">
      <View className="flex-row items-center gap-3">
        <Avatar
          name={name || 'Tài xế'}
          uri={booking?.driverAvatarUrl || trip?.driver?.avatarUrl}
          size={40}
          accessibilityLabel="Ảnh đại diện tài xế"
        />
        <View className="min-w-0 flex-1 gap-1">
          <Text className="text-xs text-muted">Tài xế của bạn</Text>
          {!!name && <Text className="font-semibold text-ink">{name}</Text>}
        </View>
        <BookingChatLink
          bookingId={bookingId}
          label={name ? `Nhắn tin với ${name}` : 'Nhắn tin với tài xế'}
          iconOnly
        />
      </View>
      {vehicle || trip?.vehicle ? (
        <VehicleCard
          compact
          label={booking?.vehicleLabel}
          details={booking?.vehiclePlate}
          type={trip?.vehicle?.vehicleType}
          photoUrl={trip?.vehicle?.photoUrl}
        />
      ) : (
        <Text className="text-sm text-muted">
          {loading ? 'Đang tải thông tin xe…' : 'Chưa tải được thông tin xe.'}
        </Text>
      )}
    </View>
  );
}
