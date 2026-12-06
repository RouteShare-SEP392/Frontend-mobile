export function dropoffTimeLabel(plannedAt?: string | null, actualAt?: string | null) {
  if (!plannedAt || !actualAt) return undefined;

  const planned = Date.parse(plannedAt);
  const actual = Date.parse(actualAt);
  if (!Number.isFinite(planned) || !Number.isFinite(actual)) return undefined;

  // Match the minute precision shown in the itinerary, while respecting the date.
  const plannedMinute = Math.floor(planned / 60000);
  const actualMinute = Math.floor(actual / 60000);
  if (actualMinute < plannedMinute) return 'Sớm hơn giờ dự kiến';
  if (actualMinute > plannedMinute) return 'Muộn hơn giờ dự kiến';
  return 'Đúng giờ dự kiến';
}
