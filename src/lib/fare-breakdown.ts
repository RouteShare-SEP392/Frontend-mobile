import type { BookingApi } from '@/types/booking-api';
import type { FareBreakdown, FareViewerRole } from '@/types/fare-breakdown';
import { formatVnd } from '@/lib/cost-estimate';

export const FARE_UPDATED_NOTIFICATION_TITLE = 'Biểu phí đã cập nhật';

const NO_FARE_STATUSES: BookingApi['status'][] = ['REJECTED', 'CANCELLED', 'EXPIRED'];

export interface FareAccess {
  role: FareViewerRole;
  estimated: boolean;
}

/** Only bookings that kept a seat have a fare to explain. */
export function bookingHasFare(status: BookingApi['status']): boolean {
  return !NO_FARE_STATUSES.includes(status);
}

/** The trip's driver sees every fare; a passenger needs a live booking on this trip. */
export function resolveFareAccess(
  userId: string | undefined,
  trip: { id: string; status: string; driver?: { id: string } | null } | undefined,
  booking: Pick<BookingApi, 'tripId' | 'status' | 'fareStatus'> | undefined,
): FareAccess | null {
  if (!userId || !trip) return null;
  if (trip.driver?.id === userId) return { role: 'DRIVER', estimated: trip.status !== 'COMPLETED' };
  if (booking && booking.tripId === trip.id && bookingHasFare(booking.status)) {
    return { role: 'PASSENGER', estimated: booking.fareStatus !== 'FINALIZED' };
  }
  return null;
}

export function driverIncome(breakdown: Pick<FareBreakdown, 'passengers' | 'platformFee'>) {
  const totalFares = breakdown.passengers.reduce((sum, p) => sum + p.finalAmount, 0);
  return { totalFares, income: totalFares - breakdown.platformFee };
}

/** Keeps one decimal so "đơn giá × quãng đường" visibly matches the base fare. */
export function formatFareKm(distanceKm: number): string {
  return `${distanceKm.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} km`;
}

export function formatDiscount(amount: number): string {
  return amount === 0 ? formatVnd(0) : `−${formatVnd(amount)}`;
}

export function formatAdjustment(amount: number): string {
  if (amount === 0) return formatVnd(0);
  return `${amount > 0 ? '+' : '−'}${formatVnd(Math.abs(amount))}`;
}
