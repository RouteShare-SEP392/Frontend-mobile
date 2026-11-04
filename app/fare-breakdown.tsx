import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';

/** Keep existing notification links, but use the canonical authorized detail screen. */
export default function FareBreakdownScreen() {
  const { tripId, bookingId } = useLocalSearchParams<{ tripId?: string; bookingId?: string }>();
  if (typeof bookingId === 'string' && bookingId)
    return <Redirect href={{ pathname: '/booking/[id]', params: { id: bookingId } }} />;
  if (typeof tripId === 'string' && tripId)
    return <Redirect href={{ pathname: '/published-trip-detail', params: { id: tripId } }} />;
  return <Redirect href="/notifications" />;
}
