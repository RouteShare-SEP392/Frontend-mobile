import { useMemo, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { BookingStatus } from '@/types';
import { MY_BOOKINGS_QUERY } from '@/graphql/queries/booking.queries';
import { formatTripDateTime } from '@/lib/format-date';

export type UpcomingTripStatus = BookingStatus.CONFIRMED | BookingStatus.PENDING;

export interface UpcomingTrip {
  id: string;
  departureLabel: string;
  originLabel: string;
  destinationLabel: string;
  status: UpcomingTripStatus;
  driverName: string;
  driverRating: number;
}

export interface HomeSummary {
  upcomingTrip: UpcomingTrip | null;
}

export function useHomeSummary(): HomeSummary & { loading: boolean } {
  const [now] = useState(Date.now);
  const { data, loading } = useQuery<{ myBookings: any[] }>(MY_BOOKINGS_QUERY, {
    fetchPolicy: 'cache-and-network',
    variables: {},
  });

  const upcomingTrip: UpcomingTrip | null = useMemo(() => {
    const list = data?.myBookings ?? [];
    const valid = list.find(
      (b: any) =>
        (b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.PENDING) &&
        new Date(b.trip?.departureTime).getTime() > now,
    );

    if (!valid) return null;

    return {
      id: valid.id,
      departureLabel: formatTripDateTime(valid.trip?.departureTime),
      originLabel: valid.pickupStop?.stopName || valid.pickupStop?.stopAddress || 'Điểm đón',
      destinationLabel: valid.dropoffStop?.stopName || valid.dropoffStop?.stopAddress || 'Điểm trả',
      status: valid.status as UpcomingTripStatus,
      driverName: valid.trip?.driver?.fullName || 'Tài xế',
      driverRating: 5.0,
    };
  }, [data, now]);

  return { upcomingTrip, loading };
}
