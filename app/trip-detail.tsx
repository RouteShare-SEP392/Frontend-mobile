import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';

export default function TripDetailRedirect() {
  const { tripId, id } = useLocalSearchParams<{ tripId?: string; id?: string }>();
  const selectedId = tripId || id;
  if (!selectedId) return <Redirect href="/search" />;
  return <Redirect href={{ pathname: '/booking/segment', params: { tripId: selectedId } }} />;
}
