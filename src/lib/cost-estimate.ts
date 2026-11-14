export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} đ`;
}

export function formatEstimatedVnd(amount: number): string {
  return formatVnd(Math.round(amount / 100) * 100);
}

/** "3.4 km" under 10 km, "12 km" above. */
export function formatKm(distanceKm: number): string {
  return `${distanceKm < 10 ? distanceKm.toFixed(1) : distanceKm.toFixed(0)} km`;
}
