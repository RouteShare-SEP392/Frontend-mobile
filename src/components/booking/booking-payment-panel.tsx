import React from 'react';
import { BookingPaymentCard, type PaymentBooking } from './booking-payment-card';
import { useBookingReceipt } from '@/hooks/use-booking-receipt';
export function BookingPaymentPanel({
  booking,
  isOwnerDriver,
  showOutstandingBadge,
}: {
  booking: PaymentBooking;
  isOwnerDriver: boolean;
  showOutstandingBadge?: boolean;
}) {
  const receipt = useBookingReceipt(booking.id);
  return (
    <BookingPaymentCard
      booking={booking}
      isOwnerDriver={isOwnerDriver}
      showOutstandingBadge={showOutstandingBadge}
      onReceived={receipt.confirm}
      onReportUnpaid={receipt.reportUnpaid}
      pending={receipt.pending}
      error={receipt.error}
    />
  );
}
