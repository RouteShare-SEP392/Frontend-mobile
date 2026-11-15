import type { ApolloClient, FetchPolicy } from '@apollo/client';
import type { Href } from 'expo-router';
import { ACTIVE_TRIP_QUERY } from '@/graphql/queries/active-trip.queries';
import { BOOKING_QUERY } from '@/graphql/queries/booking.queries';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';

type TargetRoute = Exclude<Href, string>;

/**
 * Resolves a notification's booking/trip reference into the right screen for
 * the signed-in user: drivers open the published trip instead of the passenger
 * booking detail screen.
 */
export async function resolveBookingNotificationTarget({
  client,
  bookingId,
  currentUserId,
  fare = false,
  checkActiveTrip = false,
  fetchPolicy = 'cache-first',
}: {
  client: ApolloClient;
  bookingId: string;
  currentUserId?: string | null;
  fare?: boolean;
  checkActiveTrip?: boolean;
  fetchPolicy?: FetchPolicy;
}): Promise<TargetRoute> {
  const passengerFallback: TargetRoute = fare
    ? { pathname: '/fare-breakdown', params: { bookingId } }
    : { pathname: '/booking/[id]', params: { id: bookingId } };

  if (!currentUserId && !checkActiveTrip) return passengerFallback;

  let booking: { tripId: string; status: string } | undefined;
  try {
    const res = await client.query<{ booking: { tripId: string; status: string } }>({
      query: BOOKING_QUERY,
      variables: { id: bookingId },
      fetchPolicy,
    });
    booking = res.data?.booking;
  } catch {
    return passengerFallback;
  }

  if (!booking?.tripId) return passengerFallback;

  if (currentUserId) {
    try {
      const tripRes = await client.query<{
        tripDetail: { status: string; driver?: { id: string } | null };
      }>({
        query: TRIP_DETAIL_QUERY,
        variables: { id: booking.tripId },
        fetchPolicy,
      });
      const trip = tripRes.data?.tripDetail;
      if (trip?.driver?.id === currentUserId) {
        if (fare) return { pathname: '/fare-breakdown', params: { tripId: booking.tripId } };
        if (checkActiveTrip && trip.status === 'IN_PROGRESS') {
          try {
            const active = await client.query({
              query: ACTIVE_TRIP_QUERY,
              variables: { tripId: booking.tripId },
              fetchPolicy: 'no-cache',
            });
            if (active.data) {
              return { pathname: '/active-trip', params: { tripId: booking.tripId } };
            }
          } catch {
            /* Fall back to published trip detail when active trip is not ready. */
          }
        }
        return { pathname: '/published-trip-detail', params: { id: booking.tripId } };
      }
    } catch {
      /* Continue to passenger resolution when trip detail cannot be loaded. */
    }
  }

  if (fare) return passengerFallback;

  if (checkActiveTrip && booking.status === 'CONFIRMED') {
    try {
      const active = await client.query({
        query: ACTIVE_TRIP_QUERY,
        variables: { tripId: booking.tripId, bookingId },
        fetchPolicy: 'no-cache',
      });
      if (active.data) {
        return {
          pathname: '/active-trip',
          params: { tripId: booking.tripId, bookingId },
        };
      }
    } catch {
      /* Booking detail remains available when trip is not active. */
    }
  }

  return passengerFallback;
}
