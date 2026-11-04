const T_FREE_MS = 2 * 60 * 60 * 1000;

export type TrustImpact = 'none' | 'standard' | 'doubled';

export const TRUST_IMPACT_TEXT: Record<TrustImpact, string> = {
  none: 'Không bị trừ Trust Score vì chưa có khách đã xác nhận.',
  standard: 'Bị trừ Trust Score vì đã có khách xác nhận.',
  doubled: 'Bị trừ gấp đôi Trust Score vì đã có khách xác nhận và còn dưới 2 giờ trước giờ đi.',
};

export const canCancelTrip = (status: string) => status === 'PUBLISHED';

export function tripCancelImpact(
  departureTime: string,
  confirmedCount: number,
  now: number,
): TrustImpact {
  if (!confirmedCount) return 'none';
  return Date.parse(departureTime) - now <= T_FREE_MS ? 'doubled' : 'standard';
}
