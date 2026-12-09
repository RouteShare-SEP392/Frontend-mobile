import React from 'react';
import type { MyBooking } from '@/types/booking';
import type { PublishedTrip, PublishedTripStop } from '@/types/published-trip';
import { BookingStatus } from '@/types';
import { formatRecordedVnd } from '@/lib/cost-estimate';
import { driverHistoryProceedsLabel } from '@/lib/fare-breakdown';
import { outcomeForStatus } from '@/lib/my-trip-list';
import { publishedTripStatusParts } from '@/lib/booking-status-copy';
import { HistoryAmount, TripHistoryRow } from './trip-history-row';

const CITY_SUFFIX = /^(?:thành phố\s+|tp\.?\s*)?(?:hồ chí minh|ho chi minh|hcm)$/iu;
const STREET_NUMBER = /^\d+[a-z]?(?:\/\d+[a-z]?)*\s+\p{L}/iu;
const SCHEDULE_OR_ROUTE_CHANGE = ['DRIVER_SCHEDULE_CHANGED', 'DRIVER_ROUTE_CHANGED'];

function compactPlaceLabel(label: string): string {
  const [first, ...area] = label.split(',').map((part) => part.trim());
  if (STREET_NUMBER.test(first)) return first;
  if (area.length && CITY_SUFFIX.test(area[area.length - 1])) {
    return [first, ...area.slice(0, -1)].join(', ');
  }
  return label;
}

function driverStopLabel(stop: PublishedTripStop | undefined, fallback: string): string {
  const name = stop?.stopName?.trim();
  const address = stop?.stopAddress?.trim();
  if (!name) return address || fallback;
  if (!address || name.includes(',') || STREET_NUMBER.test(name) || name.length > 18) return name;

  const normalizedName = name.toLocaleLowerCase('vi');
  const [first, ...areas] = address.split(',').map((part) => part.trim());
  const normalizedFirst = first.toLocaleLowerCase('vi');
  const usefulArea = (normalizedFirst === normalizedName ? areas : [first, ...areas]).find(
    (part) => part && !CITY_SUFFIX.test(part) && !/^việt nam$/iu.test(part),
  );
  if (!usefulArea) return name;
  if (usefulArea.toLocaleLowerCase('vi').startsWith(normalizedName + ' ')) return usefulArea;
  return name + ', ' + usefulArea;
}

function originWithoutSharedSuffix(origin: string, destination: string): string {
  const originParts = origin.split(',').map((part) => part.trim());
  const destinationParts = destination.split(',').map((part) => part.trim());
  const originalLength = originParts.length;
  while (
    originParts.length > 1 &&
    destinationParts.length > 1 &&
    originParts[originParts.length - 1].toLocaleLowerCase('vi') ===
      destinationParts[destinationParts.length - 1].toLocaleLowerCase('vi')
  ) {
    originParts.pop();
    destinationParts.pop();
  }
  return originParts.length < originalLength ? originParts.join(', ') : origin;
}

export function BookingHistoryRow({
  booking,
  onOpen,
  onRebook,
}: {
  booking: MyBooking;
  onOpen: (bookingId: string) => void;
  onRebook: (route: NonNullable<MyBooking['rebookRoute']>) => void;
}) {
  const completed = booking.status === BookingStatus.COMPLETED;
  const pickupAt = completed ? booking.boardedAt || booking.departureAt : booking.departureAt;
  const rawAmount = booking.fareAmount?.trim();
  const amount = rawAmount ? Number(rawAmount) : NaN;
  const fare =
    booking.fareFinalized && Number.isFinite(amount) && amount >= 0
      ? formatRecordedVnd(amount)
      : null;
  const rebookRoute = booking.rebookRoute;
  const origin = compactPlaceLabel(booking.originLabel);
  const destination = compactPlaceLabel(booking.destinationLabel);
  return (
    <TripHistoryRow
      isDriver={false}
      recurring={booking.isRecurringTrip === true}
      outcome={outcomeForStatus(booking.status)}
      origin={originWithoutSharedSuffix(origin, destination)}
      destination={destination}
      date={pickupAt}
      vehicleLabel={booking.driver.vehicleLabel || booking.driver.vehiclePlate}
      amount={fare && completed ? <HistoryAmount fare={fare} /> : undefined}
      onOpen={() => onOpen(booking.id)}
      onRebook={rebookRoute ? () => onRebook(rebookRoute) : undefined}
    />
  );
}

export function DriverTripHistoryRow({
  trip,
  onOpen,
}: {
  trip: PublishedTrip;
  onOpen: (id: string) => void;
}) {
  const origin = trip.stops?.find((stop) => stop.stopType === 'ORIGIN');
  const destination = trip.stops?.find((stop) => stop.stopType === 'DESTINATION');
  const amount =
    trip.historyNetCollectedAmount == null ? NaN : Number(trip.historyNetCollectedAmount);
  const reasonLine =
    trip.status === 'CANCELLED' && SCHEDULE_OR_ROUTE_CHANGE.includes(trip.cancellationReason ?? '')
      ? publishedTripStatusParts(trip)?.summary
      : undefined;
  const vehicleLabel = trip.vehicle
    ? `${trip.vehicle.make} ${trip.vehicle.model} · ${trip.vehicle.plateNumber}`
    : 'Xe cá nhân';
  return (
    <TripHistoryRow
      isDriver
      recurring={Boolean(trip.recurringTemplateId)}
      outcome={outcomeForStatus(trip.status)}
      origin={driverStopLabel(origin, 'Điểm xuất phát')}
      destination={driverStopLabel(destination, 'Điểm đến')}
      date={trip.actualStartedAt || trip.departureTime}
      vehicleLabel={vehicleLabel}
      reasonLine={reasonLine}
      amount={
        Number.isFinite(amount) ? (
          <HistoryAmount
            fare={driverHistoryProceedsLabel(trip.historyNetCollectedAmount)}
            incoming={amount > 0}
          />
        ) : undefined
      }
      onOpen={() => onOpen(trip.id)}
    />
  );
}
