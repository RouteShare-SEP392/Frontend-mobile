import type { BookingApi } from '@/types/booking-api';

export function bookingStatusCopy(
  booking: Pick<
    BookingApi,
    'status' | 'rejectionReasonCode' | 'driverRejectionExplanation' | 'cancellationReasonCode'
  >,
): string {
  switch (booking.status) {
    case 'PENDING':
      return 'Chờ tài xế duyệt, chưa giữ ghế.';
    case 'CONFIRMED':
      return 'Tài xế đã xác nhận chỗ của bạn.';
    case 'REJECTED':
      if (booking.rejectionReasonCode === 'PICKUP_PASSED')
        return 'Xe đã qua điểm đón trước khi yêu cầu được duyệt.';
      return booking.rejectionReasonCode === 'SEATS_UNAVAILABLE'
        ? 'Chặng này đã hết ghế sau khi tài xế duyệt yêu cầu khác.'
        : booking.driverRejectionExplanation || 'Tài xế không thể nhận yêu cầu này.';
    case 'EXPIRED':
      return 'Yêu cầu đã hết hạn vào giờ đón dự kiến.';
    case 'CANCELLED':
      if (booking.cancellationReasonCode === 'DRIVER_ROUTE_CHANGED')
        return 'Tài xế cập nhật tuyến đường. Bạn cần xem chuyến thay thế và đặt lại.';
      if (booking.cancellationReasonCode === 'DRIVER_SCHEDULE_CHANGED')
        return 'Đặt chỗ đã hủy do tài xế thay đổi giờ. Bạn có thể xem lại lịch và đặt chuyến phù hợp.';
      if (booking.cancellationReasonCode === 'DRIVER_CANCELLED')
        return 'Tài xế đã hủy chuyến hoặc đặt chỗ của bạn.';
      if (booking.cancellationReasonCode === 'VEHICLE_BREAKDOWN')
        return 'Chuyến gián đoạn do xe gặp sự cố.';
      return booking.cancellationReasonCode === 'PASSENGER_ABSENCE_REPORTED'
        ? 'Tài xế báo chưa gặp khách. Đây chưa phải kết luận lỗi của bạn.'
        : booking.cancellationReasonCode === 'PICKUP_DELAYED'
          ? 'Đặt chỗ đã hủy sau khi quá giờ hẹn mà chưa được đón.'
          : 'Yêu cầu đã được hủy.';
    case 'COMPLETED':
      return 'Chuyến đi đã hoàn thành.';
  }
}
