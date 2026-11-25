/** Money is shown to the nearest 100 đ: 15.748,78 → 15.700 đ, 15.750 → 15.800 đ. */
export function roundVnd(amount: number): number {
  const rounded = Math.sign(amount) * Math.round(Math.abs(amount) / 100) * 100;
  return rounded === 0 ? 0 : rounded; // avoid "-0"
}

/** Amounts of money (fares, totals, fees, balances, discounts), rounded to hundreds. */
export function formatVnd(amount: number): string {
  return `${roundVnd(amount).toLocaleString('vi-VN')} đ`;
}

export function formatEstimatedVnd(amount: number): string {
  return formatVnd(amount);
}

/** Finalized fares and receipts already reflect the server's rounding policy. */
export function formatRecordedVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} đ`;
}

/** Unit prices such as đ/km are shown as entered (whole đồng), never rounded to hundreds. */
export function formatVndRate(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} đ`;
}

/** "3.4 km" under 10 km, "12 km" above. */
export function formatKm(distanceKm: number): string {
  return `${distanceKm < 10 ? distanceKm.toFixed(1) : distanceKm.toFixed(0)} km`;
}
