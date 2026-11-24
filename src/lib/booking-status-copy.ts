import type { BookingApi } from '@/types/booking-api';
import type { PublishedTrip } from '@/types/published-trip';

export function hasConfirmedBooking(booking: Pick<BookingApi, 'confirmedAt' | 'status'>) {
  return (
    Boolean(booking.confirmedAt) || booking.status === 'COMPLETED' || booking.status === 'CONFIRMED'
  );
}

export interface StatusReasonParts {
  summary: string;
  detail?: string;
}

function formatParts({ summary, detail }: StatusReasonParts): string {
  return detail ? `${summary} Lý do: ${detail}` : summary;
}

export function bookingStatusParts(
  booking: Pick<
    BookingApi,
    | 'status'
    | 'rejectionReasonCode'
    | 'driverRejectionExplanation'
    | 'cancellationReasonCode'
    | 'cancellationExplanation'
  >,
): StatusReasonParts {
  switch (booking.status) {
    case 'PENDING':
      return { summary: 'Chờ tài xế duyệt, chưa giữ ghế.' };
    case 'CONFIRMED':
      return { summary: 'Tài xế đã xác nhận chỗ của bạn.' };
    case 'REJECTED': {
      if (booking.rejectionReasonCode === 'PICKUP_PASSED')
        return { summary: 'Xe đã qua điểm đón trước khi yêu cầu được duyệt.' };
      if (booking.rejectionReasonCode === 'SEATS_UNAVAILABLE')
        return { summary: 'Chặng này đã hết chỗ.' };
      const reason = booking.driverRejectionExplanation?.trim() || undefined;
      return { summary: 'Tài xế không thể nhận yêu cầu này.', detail: reason };
    }
    case 'EXPIRED':
      return { summary: 'Yêu cầu đặt chỗ đã hết hạn do quá giờ đón mà chưa được tài xế duyệt.' };
    case 'CANCELLED': {
      let summary: string;
      switch (booking.cancellationReasonCode) {
        case 'DRIVER_ROUTE_CHANGED':
          summary = 'Tài xế cập nhật tuyến đường. Bạn cần xem chuyến thay thế và đặt lại.';
          break;
        case 'DRIVER_SCHEDULE_CHANGED':
          summary =
            'Đặt chỗ đã hủy do tài xế thay đổi giờ. Bạn có thể xem lại lịch và đặt chuyến phù hợp.';
          break;
        case 'DRIVER_CANCELLED':
          summary = 'Chuyến đi đã bị tài xế hủy.';
          break;
        case 'PASSENGER_CANCELLED':
          summary = 'Bạn đã hủy yêu cầu đặt chỗ.';
          break;
        case 'VEHICLE_BREAKDOWN':
          summary = 'Chuyến gián đoạn do xe gặp sự cố.';
          break;
        case 'PASSENGER_ABSENCE_REPORTED':
          summary = 'Tài xế báo chưa gặp khách. Đây chưa phải kết luận lỗi của bạn.';
          break;
        case 'PICKUP_DELAYED':
          summary = 'Đặt chỗ đã hủy sau khi quá giờ hẹn mà chưa được đón.';
          break;
        default:
          summary = 'Yêu cầu đã được hủy.';
          break;
      }
      return {
        summary,
        detail: booking.cancellationExplanation?.trim() || undefined,
      };
    }
    case 'COMPLETED':
      return { summary: 'Chuyến đi đã hoàn thành.' };
  }
}

export function bookingStatusCopy(
  booking: Pick<
    BookingApi,
    | 'status'
    | 'rejectionReasonCode'
    | 'driverRejectionExplanation'
    | 'cancellationReasonCode'
    | 'cancellationExplanation'
  >,
): string {
  return formatParts(bookingStatusParts(booking));
}

export function publishedTripStatusParts(
  trip: Pick<PublishedTrip, 'status' | 'cancellationReason'>,
): StatusReasonParts | undefined {
  if (trip.status === 'EXPIRED') {
    return { summary: 'Chuyến đi đã hết hạn do chưa khởi hành.' };
  }
  if (trip.status === 'CANCELLED') {
    const reason = trip.cancellationReason?.trim();
    switch (reason) {
      case 'DRIVER_CANCELLED':
        return { summary: 'Bạn đã hủy chuyến đi này.' };
      case 'DRIVER_SCHEDULE_CHANGED':
        return { summary: 'Chuyến đã hủy do thay đổi lịch khởi hành.' };
      case 'DRIVER_ROUTE_CHANGED':
        return { summary: 'Chuyến đã hủy do thay đổi tuyến đường.' };
      case 'DRIVER_NO_SHOW':
        return { summary: 'Chuyến bị hủy do chưa khởi hành đúng giờ.' };
      case 'VEHICLE_BREAKDOWN':
        return { summary: 'Chuyến gián đoạn do xe gặp sự cố.' };
      case 'ADMIN_CANCELLED':
        return { summary: 'Chuyến đã bị hệ thống hủy.' };
      default:
        return { summary: 'Bạn đã hủy chuyến đi này.', detail: reason || undefined };
    }
  }
  return undefined;
}

export function publishedTripStatusCopy(
  trip: Pick<PublishedTrip, 'status' | 'cancellationReason'>,
): string | undefined {
  const parts = publishedTripStatusParts(trip);
  return parts ? formatParts(parts) : undefined;
}
