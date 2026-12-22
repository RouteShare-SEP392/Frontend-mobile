import type { ActiveTripView, JourneyAction } from '@/types/active-trip';
import { currentVehiclePosition } from './active-trip-presentation';
export type { JourneyAction };
export function driverActions(view: ActiveTripView, now: number): JourneyAction[] {
  if (
    view.role !== 'DRIVER' ||
    view.positionQuality !== 'USABLE' ||
    !currentVehiclePosition(view.position, view.gpsMaxAgeSeconds, now) ||
    view.nextMilestoneId !== view.milestones[0]?.id
  )
    return [];
  const allowed = view.allowedActions ?? [];
  return view.uncollectedBookings?.length
    ? allowed.filter((action) => action !== 'COMPLETE')
    : allowed;
}
export const JOURNEY_LABELS: Record<JourneyAction, string> = {
  ARRIVE_PICKUP: 'Đã đến điểm đón',
  BOARD: 'Xác nhận mã đón',
  ABSENCE: 'Chưa gặp khách',
  ALIGHT: 'Xác nhận trả khách',
  ARRIVE_REST: 'Bắt đầu dừng',
  DEPART_REST: 'Tiếp tục hành trình',
  COMPLETE: 'Kết thúc chuyến',
};
