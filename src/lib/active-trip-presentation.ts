import type { ActiveMilestone, ActivePosition } from '@/types/active-trip';
export function groupMilestones<
  T extends Pick<
    ActiveMilestone,
    'id' | 'type' | 'label' | 'routeMeters' | 'latitude' | 'longitude'
  >,
>(items: T[]) {
  const groups: { id: string; items: T[] }[] = [];
  for (const item of items) {
    const group = groups.find(
      (g) =>
        Math.abs(g.items[0].routeMeters - item.routeMeters) < 2 &&
        Math.abs(g.items[0].latitude - item.latitude) < 0.000001 &&
        Math.abs(g.items[0].longitude - item.longitude) < 0.000001,
    );
    if (group) group.items.push(item);
    else groups.push({ id: item.id, items: [item] });
  }
  const priority: Record<string, number> = { DROPOFF: 0, PICKUP: 1, REST: 2, DESTINATION: 3 };
  for (const group of groups)
    group.items.sort((a, b) => (priority[a.type] ?? 9) - (priority[b.type] ?? 9));
  return groups;
}
export function currentVehiclePosition(
  p: ActivePosition | null | undefined,
  maxAge: number,
  now = Date.now(),
): ActivePosition | null {
  const age = p ? now - Date.parse(p.sampledAt) : Infinity;
  return p && Number.isFinite(age) && age >= -5000 && age <= maxAge * 1000 ? p : null;
}
export const activeTime = (v?: string | null) =>
  v
    ? new Date(v).toLocaleTimeString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Đang cập nhật';
