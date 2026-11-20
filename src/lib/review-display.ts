import { formatVietnamDisplayDate } from '@/lib/trip-calendar';
import type { SubmittedReview } from '@/types/review';

const VN = 'Asia/Ho_Chi_Minh';

function partsOf(value: string | null | undefined) {
  const time = value ? Date.parse(value) : NaN;
  if (!Number.isFinite(time)) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: VN,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(time);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return { day: get('day'), month: get('month'), year: get('year') };
}

/** Trip date only ("15 Th11 2026"): the review list has no actual pickup time, so no clock time. */
export function reviewTripDate(value?: string | null): string {
  return formatVietnamDisplayDate(value);
}

/** Section key and title for grouping by trip month ("Tháng 11 2026"). */
export function reviewMonth(value?: string | null): { key: string; title: string } {
  const p = partsOf(value);
  if (!p) return { key: 'unknown', title: 'Chưa rõ ngày' };
  return { key: `${p.year}-${p.month}`, title: `Tháng ${Number(p.month)} ${p.year}` };
}

/**
 * One consistent short place name: the first part of the label, plus the next part when the
 * first is too generic to recognise on its own (e.g. "Chợ, Tân Thới Hiệp, …" → "Chợ, Tân Thới Hiệp").
 */
export function shortPlace(label?: string | null): string {
  const parts = (label ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return '';
  if (parts[0].length <= 10 && parts[1]) return `${parts[0]}, ${parts[1]}`;
  return parts[0];
}

/** Groups reviews by trip month, keeping the order in which months first appear. */
export function groupReviewsByMonth(items: SubmittedReview[]) {
  const sections = new Map<string, { key: string; title: string; data: SubmittedReview[] }>();
  for (const item of items) {
    const month = reviewMonth(item.plannedPickupTime);
    const section = sections.get(month.key) ?? { ...month, data: [] };
    section.data.push(item);
    sections.set(month.key, section);
  }
  return Array.from(sections.values());
}
