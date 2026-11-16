import { BookingStatus } from '@/types';
import type { BookingApi } from '@/types/booking-api';
import type { MyBooking } from '@/types/booking';
import { bookingStatusCopy } from './booking-status-copy';
import { bookingFare, collectionLabel } from './fare-breakdown';

export function toMyBooking(booking: BookingApi): MyBooking {
  const name = booking.driverDisplayName || 'Tài xế RouteShare';
  const parts = name.trim().split(/\s+/);
  const initials =
    parts.length > 1
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  return {
    id: booking.id,
    isRecurringTrip: booking.isRecurringTrip,
    tripCode: booking.bookingCode,
    status: booking.status as BookingStatus,
    departureAt: booking.plannedPickupTime,
    plannedDropoffTime: booking.plannedDropoffTime,
    boardedAt: booking.boardedAt,
    alightedAt: booking.alightedAt,
    originLabel: booking.pickupLabel,
    destinationLabel: booking.dropoffLabel,
    driver: {
      id: '',
      name,
      initials,
      rating: 0,
      vehicleLabel: booking.vehicleLabel || 'Xe đã đăng ký',
      vehiclePlate: booking.vehiclePlate || '',
    },
    seats: booking.seatsBooked,
    totalPrice: Number(booking.estimatedTotalAmount ?? 0),
    fareAmount: bookingFare(booking).amount,
    fareFinalized: bookingFare(booking).finalized,
    collectionLabel:
      booking.fareStatus === 'FINALIZED' ? collectionLabel(booking, false) : undefined,
    endedReason: ['REJECTED', 'EXPIRED', 'CANCELLED'].includes(booking.status)
      ? bookingStatusCopy(booking)
      : undefined,
  };
}
