import type { PublishSchedulePreview, PublishScheduleStop } from '@/types/publish-trip';
export function combineVietnamDateTime(date: Date, time: string): string | null {
  if (!Number.isFinite(date.getTime()) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return new Date(`${day}T${time}:00+07:00`).toISOString();
}
export function formatVietnamTimestamp(iso: string): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return 'Giờ không hợp lệ';
  const parts = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${part('hour')}:${part('minute')} ${part('day')}/${part('month')}/${part('year')}`;
}
/** ETA có thể có giây; lựa chọn theo phút phải nằm hoàn toàn trong giới hạn.
 * Làm tròn giờ sớm nhất lên, giờ muộn nhất xuống. Đi tiếp ngay vẫn dùng ETA
 * chính xác qua lựa chọn mặc định, không bị mất giây do bộ chọn HH:mm.
 */
export function getStopDepartureBounds(arrivalIso: string, limit: number) {
  const ms = Date.parse(arrivalIso);
  return {
    minMinuteMs: Math.ceil(ms / 60000) * 60000,
    maxMinuteMs: Math.floor((ms + limit * 60000) / 60000) * 60000,
  };
}
/**
 * Preview cục bộ khi sửa giờ, không gọi lại Directions nếu tuyến không đổi.
 * Tính từ giờ rời mốc trước để cộng đủ thời gian nghỉ vào ETA tiếp theo.
 * BE tính lại khi đăng; preview FE không phải nguồn dữ liệu tin cậy để lưu.
 */
export function computePublishSchedule(
  departureIso: string,
  legDurationsSeconds: readonly number[],
  waypointDepartures: readonly (string | undefined)[],
  maxStopWaitMinutes: number,
): PublishSchedulePreview {
  const start = Date.parse(departureIso);
  const errors: (string | undefined)[] = waypointDepartures.map(() => undefined);
  if (
    !Number.isFinite(start) ||
    !legDurationsSeconds.length ||
    waypointDepartures.length !== legDurationsSeconds.length - 1 ||
    !Number.isInteger(maxStopWaitMinutes) ||
    maxStopWaitMinutes < 1 ||
    maxStopWaitMinutes > 1440 ||
    legDurationsSeconds.some((d) => !Number.isFinite(d) || d <= 0)
  )
    return { stops: [], waypointErrors: errors, estimatedArrivalIso: null, isValid: false };
  const stops: PublishScheduleStop[] = [
    {
      sequenceOrder: 0,
      arrivalIso: new Date(start).toISOString(),
      departureIso: new Date(start).toISOString(),
    },
  ];
  let previous = start;
  for (let i = 0; i < legDurationsSeconds.length; i++) {
    const arrival = previous + legDurationsSeconds[i] * 1000;
    const chosen = waypointDepartures[i];
    const departure = chosen === undefined ? arrival : Date.parse(chosen);
    const valid =
      Number.isFinite(departure) &&
      departure >= arrival &&
      departure <= arrival + maxStopWaitMinutes * 60000;
    if (!valid && i < errors.length)
      errors[i] = `Chọn giờ rời từ giờ đến dự kiến đến tối đa ${maxStopWaitMinutes} phút sau đó.`;
    stops.push({
      sequenceOrder: i + 1,
      arrivalIso: new Date(arrival).toISOString(),
      departureIso: chosen ?? new Date(arrival).toISOString(),
    });
    // Giữ nguyên giờ người dùng nhập để họ thấy lỗi và tự chọn lại.
    // Với giờ sai, dùng ETA để dựng preview phía sau; isValid=false chặn đăng,
    // nên giá trị tạm này tuyệt đối không trở thành lịch đã xác nhận.
    previous = valid ? departure : arrival;
  }
  return {
    stops,
    waypointErrors: errors,
    estimatedArrivalIso: new Date(previous).toISOString(),
    isValid: !errors.some(Boolean),
  };
}
