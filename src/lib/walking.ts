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
  if (!minutes) return walk.meters.toLocaleString('vi-VN') + ' m';
  return walk.meters.toLocaleString('vi-VN') + ' m · đi bộ ~' + minutes + ' phút';
}
