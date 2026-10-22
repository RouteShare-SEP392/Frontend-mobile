import type { BookingApi } from '@/types/booking-api';

export function bookingStatusCopy(
  booking: Pick<BookingApi, 'status' | 'rejectionReasonCode' | 'driverRejectionExplanation'>,
): string {
  switch (booking.status) {
    case 'PENDING':
      return 'Chờ tài xế duyệt, chưa giữ ghế.';
    case 'CONFIRMED':
      return 'Tài xế đã xác nhận chỗ của bạn.';
    case 'REJECTED':
      return booking.rejectionReasonCode === 'SEATS_UNAVAILABLE'
        ? 'Chặng này đã hết ghế sau khi tài xế duyệt yêu cầu khác.'
        : booking.driverRejectionExplanation || 'Tài xế không thể nhận yêu cầu này.';
    case 'EXPIRED':
      return 'Yêu cầu đã hết hạn vào giờ đón dự kiến.';
    case 'CANCELLED':
      return 'Yêu cầu đã được hủy.';
    case 'COMPLETED':
      return 'Chuyến đi đã hoàn thành.';
  }
}
