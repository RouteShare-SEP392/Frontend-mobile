import { formatVietnamDisplayDate } from '@/lib/trip-calendar';
import type { EnrollmentStatus } from '@/types/recurring-enrollment';
export const recurringWeekdays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export const enrollmentStatusLabel: Record<EnrollmentStatus, string> = {
  PENDING_APPROVAL: 'Chờ tài xế duyệt',
  APPROVED: 'Đã duyệt định kỳ',
  NEEDS_CONSENT: 'Cần xác nhận lại',
  REJECTED: 'Đã từ chối',
  STOPPED: 'Đã dừng',
};
const reasons: Record<string, string> = {
  CONSENT_REQUIRED: 'Lịch vượt phạm vi đã đồng ý',
  ACCOUNT_LOCK_REQUESTED: 'Chuyến này hiện không nhận đặt chỗ mới',
  CONDUCT_POINTS_EXHAUSTED: 'Đã hết điểm tuân thủ hành khách',
  PASSENGER_SCHEDULE_CONFLICT: 'Trùng lịch đã xác nhận của bạn',
  SEATS_UNAVAILABLE: 'Không đủ ghế trên chặng',
  STOPPED: 'Đăng ký đã dừng',
  SKIPPED: 'Đã bỏ qua ngày này',
  EXPIRED: 'Đã hết thời gian ưu tiên',
  TRIP_TERMINATED: 'Chuyến đã bắt đầu hoặc kết thúc',
  STALE_VERSION: 'Lịch đã thay đổi',
  EXISTING_BOOKING: 'Đã có đặt chỗ cho ngày này',
};
const states: Record<string, string> = {
  READY: 'Đang xử lý',
  INVITED: 'Mời đăng ký',
  BOOKED: 'Đã có đặt chỗ',
  SKIPPED: 'Đã bỏ qua',
  BLOCKED: 'Chưa thể đăng ký',
  OBSOLETE: 'Lời mời không còn hiệu lực',
};
export function recurringReason(code: string | null | undefined): string {
  return code ? (reasons[code] ?? 'Vui lòng xem chi tiết lịch.') : '';
}
export function recurringDateState(state: string): string {
  return states[state] ?? 'Vui lòng tải lại trạng thái.';
}
export function recurringLocalDate(date: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? formatVietnamDisplayDate(date) : 'Ngày chưa xác định';
}
