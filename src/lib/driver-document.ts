import type { DriverVerificationItem } from '@/graphql/queries/driver.queries';

/** A document this close to expiry is flagged "Sắp hết hạn". */
export const EXPIRY_WARNING_DAYS = 60;

/** Why a document row needs the driver's attention; null when nothing to show. */
export type DocumentAttention = 'NOT_SUBMITTED' | 'PENDING' | 'REJECTED' | 'EXPIRING' | 'EXPIRED';

export const ATTENTION_LABEL: Record<DocumentAttention, string> = {
  NOT_SUBMITTED: 'Chưa nộp',
  PENDING: 'Chờ duyệt',
  REJECTED: 'Bị từ chối',
  EXPIRING: 'Sắp hết hạn',
  EXPIRED: 'Đã hết hạn',
};

export function maskDocumentNumber(value?: string | null): string {
  if (!value) return '';
  return value.length > 4 ? `•••• ${value.slice(-4)}` : value;
}

function parseDate(value?: string | null): number | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

/** "12/2030" in Vietnam time; empty when the date is missing or invalid. */
export function formatMonthYear(value?: string | null): string {
  const time = parseDate(value);
  if (time === null) return '';
  // vi-VN month+year formats as "tháng 12, 2030", so assemble "MM/YYYY" from the parts.
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(time);
  const month = parts.find((p) => p.type === 'month')?.value ?? '';
  const year = parts.find((p) => p.type === 'year')?.value ?? '';
  return `${month}/${year}`;
}

/** "05/03/2021" in Vietnam time; empty when the date is missing or invalid. */
export function formatFullDate(value?: string | null): string {
  const time = parseDate(value);
  if (time === null) return '';
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(time);
}

/**
 * Status pill shown on the list row. Approved documents show nothing unless they are
 * about to expire. Expiry is only known when the backend sends `expiresAt`.
 */
export function documentAttention(
  doc: DriverVerificationItem | null | undefined,
  now: number,
): DocumentAttention | null {
  if (!doc || doc.status === 'NOT_SUBMITTED') return 'NOT_SUBMITTED';
  if (doc.status === 'PENDING') return 'PENDING';
  if (doc.status === 'REJECTED') return 'REJECTED';
  const expires = parseDate(doc.expiresAt);
  if (expires === null) return null;
  if (expires <= now) return 'EXPIRED';
  if (expires - now <= EXPIRY_WARNING_DAYS * 86_400_000) return 'EXPIRING';
  return null;
}

/** The single secondary line: expiry for a licence when known, otherwise the masked number. */
export function documentSubtitle(doc: DriverVerificationItem | null | undefined): string {
  if (!doc) return 'Chưa nộp giấy tờ';
  const expiry = formatMonthYear(doc.expiresAt);
  if (doc.type === 'DRIVER_LICENSE' && expiry) return `Hết hạn ${expiry}`;
  return maskDocumentNumber(doc.documentNumber);
}

export function documentTitle(doc: Pick<DriverVerificationItem, 'type' | 'licenseClass'>): string {
  if (doc.type === 'IDENTITY_CARD') return 'Căn cước công dân';
  return doc.licenseClass ? `Giấy phép lái xe · ${doc.licenseClass}` : 'Giấy phép lái xe';
}
