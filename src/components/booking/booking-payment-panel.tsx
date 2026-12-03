import React from 'react';
import { BookingPaymentCard, type PaymentBooking } from './booking-payment-card';
import { useBookingReceipt } from '@/hooks/use-booking-receipt';
import { BookingTransferAction } from './booking-transfer-action';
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
  const amount = Number(booking.totalAmount);
  const showTransfer =
    booking.supportsDropoffSettlement &&
    booking.fareStatus === 'FINALIZED' &&
    Number.isInteger(amount) &&
    amount > 0 &&
    !['RECEIVED', 'NOT_REQUIRED'].includes(booking.collectionState ?? '');
  return (
    <BookingPaymentCard
      booking={booking}
      isOwnerDriver={isOwnerDriver}
      showOutstandingBadge={showOutstandingBadge}
      onReceived={receipt.confirm}
      driverReceiptAction={
        showTransfer && isOwnerDriver ? (
          <BookingTransferAction
            key={booking.id}
            bookingId={booking.id}
            driver
            amount={amount}
            pending={receipt.pending}
            confirm={receipt.confirmTransfer}
            confirmCash={receipt.confirm}
          />
        ) : undefined
      }
      pending={receipt.pending}
      error={receipt.error}
      transferAction={
        showTransfer && !isOwnerDriver ? (
          <BookingTransferAction key={booking.id} bookingId={booking.id} driver={false} />
        ) : undefined
      }
    />
  );
}
