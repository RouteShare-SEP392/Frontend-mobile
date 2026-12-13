export function roundVnd(amount: number): number {
  const rounded = Math.sign(amount) * Math.round(Math.abs(amount));
  return rounded === 0 ? 0 : rounded; // avoid "-0"
}

/** Amounts of money (fares, totals, fees, balances, discounts), rounded to whole đồng. */
export function formatVnd(amount: number): string {
  return `${roundVnd(amount).toLocaleString('vi-VN')} đ`;
}

export function formatEstimatedVnd(amount: number): string {
  return formatVnd(amount);
}

/** Display recorded amounts in whole đồng while preserving the stored amount. */
export function formatRecordedVnd(amount: number): string {
  return formatVnd(amount);
}

/** Unit prices such as đ/km are shown as entered (whole đồng), never rounded to whole đồng. */
export function formatVndRate(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} đ`;
}

/** "3.4 km" under 10 km, "12 km" above. */
export function formatKm(distanceKm: number): string {
  return `${distanceKm < 10 ? distanceKm.toFixed(1) : distanceKm.toFixed(0)} km`;
}
