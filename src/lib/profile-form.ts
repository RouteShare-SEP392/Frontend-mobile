import { CombinedGraphQLErrors } from '@apollo/client/errors';

export const FULL_NAME_MAX_LENGTH = 100;
export const DATE_OF_BIRTH_MIN = '1900-01-01';
export const DATE_OF_BIRTH_PICKER_DEFAULT = '2000-01-01';

const FULL_NAME_MIN_LENGTH = 2;
const FULL_NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ .'’-]+[\p{L}\p{M}]+)*\.?$/u;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

const pad = (n: number) => String(n).padStart(2, '0');

/** Calendar date in the device timezone; never derived from UTC to avoid off-by-one days. */
export const dateToIsoDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function isoDateToDate(value: string): Date {
  const [, year, month, day] = ISO_DATE_PATTERN.exec(value) ?? [];
  return new Date(Number(year), Number(month) - 1, Number(day));
}

function isRealIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return dateToIsoDate(isoDateToDate(value)) === value;
}

export function formatDateOfBirth(value?: string | null): string | null {
  const match = value ? ISO_DATE_PATTERN.exec(value) : null;
  return match ? `${match[3]}/${match[2]}/${match[1]}` : null;
}

/** Names already on the account stay saveable, so older accounts can edit other fields. */
export function getFullNameError(value: string, savedValue = ''): string | undefined {
  const name = value.trim();
  if (name.length < FULL_NAME_MIN_LENGTH)
    return 'Vui lòng nhập họ và tên đầy đủ (tối thiểu 2 ký tự).';
  if (name.length > FULL_NAME_MAX_LENGTH) return 'Họ và tên không vượt quá 100 ký tự.';
  if (name !== savedValue.trim() && !FULL_NAME_PATTERN.test(name))
    return "Họ và tên chỉ gồm chữ cái, khoảng trắng và các dấu . ' -";
  return undefined;
}

export function getDateOfBirthError(value: string, today = new Date()): string | undefined {
  if (!value) return undefined;
  if (!isRealIsoDate(value)) return 'Ngày sinh không hợp lệ.';
  if (value < DATE_OF_BIRTH_MIN) return 'Năm sinh phải từ năm 1900 trở đi.';
  if (value > dateToIsoDate(today)) return 'Ngày sinh không được nằm trong tương lai.';
  return undefined;
}

export function updateProfileError(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) {
    const rejected = error.errors.find((e) => e.extensions?.code === 'BAD_REQUEST');
    if (rejected)
      return rejected.message && !rejected.message.endsWith('Exception')
        ? rejected.message
        : 'Thông tin hồ sơ không hợp lệ. Vui lòng kiểm tra lại.';
  }
  return 'Không thể cập nhật hồ sơ. Kiểm tra kết nối và thử lại.';
}
