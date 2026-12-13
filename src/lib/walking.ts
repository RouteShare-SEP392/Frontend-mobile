export interface Walk {
  meters: number;
  seconds: number;
  polyline?: string;
}

export function walkingLabel(walk: Walk | null | undefined, fallback: string) {
  if (!walk) return fallback + ' theo đường thẳng';
  const minutes = Math.max(1, Math.ceil(walk.seconds / 60));
  return walk.meters.toLocaleString('vi-VN') + ' m · đi bộ ~' + minutes + ' phút';
}
