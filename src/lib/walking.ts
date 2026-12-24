export interface Walk {
  meters: number;
  seconds: number;
  polyline?: string;
}

export function walkingMinutes(walk?: Walk | null) {
  return walk && Number.isFinite(walk.seconds) && walk.seconds > 0
    ? Math.max(1, Math.ceil(walk.seconds / 60))
    : null;
}

export function walkingLabel(walk: Walk | null | undefined, fallback: string) {
  if (!walk) return fallback + ' theo đường thẳng';
  const minutes = walkingMinutes(walk);
  const distance =
    walk.meters < 1000
      ? walk.meters + ' m'
      : (walk.meters / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' km';
  if (!minutes) return distance;
  const label =
    minutes < 60
      ? minutes + ' phút'
      : Math.floor(minutes / 60) + ' giờ' + (minutes % 60 ? ' ' + (minutes % 60) + ' phút' : '');
  return distance + ' · đi bộ ~' + label;
}

export function pickupReadiness(at: string, now: number, walk?: Walk | null) {
  const remaining = Date.parse(at) - now;
  const expired = remaining <= 0;
  const lateMinutes =
    !expired &&
    Number.isFinite(remaining) &&
    walk &&
    Number.isFinite(walk.seconds) &&
    walk.seconds > 0
      ? Math.max(0, Math.ceil((walk.seconds * 1000 - remaining) / 60000))
      : 0;
  return {
    expired,
    lateMinutes,
    message: expired
      ? 'Đã qua giờ đón. Vui lòng tìm chuyến khác.'
      : lateMinutes
        ? `Nếu đi bộ từ điểm đi, bạn có thể đến muộn khoảng ${lateMinutes} phút.`
        : null,
  };
}
