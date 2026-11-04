import { z } from 'zod';
import type { EmergencyContact } from '@/stores/use-emergency-contacts-store';

export const emergencyContactSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập họ tên.').max(60, 'Họ tên tối đa 60 ký tự.'),
  phone: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập số điện thoại.')
    .regex(
      /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/,
      'Số điện thoại không đúng định dạng di động Việt Nam (VD: 0912345678).',
    ),
  relationship: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mối quan hệ.')
    .max(30, 'Mối quan hệ tối đa 30 ký tự.'),
});
export type EmergencyContactFormValues = z.infer<typeof emergencyContactSchema>;

/** +84 and 0 prefixes are the same number. */
export function normalizePhone(phone: string): string {
  return phone.trim().replace(/^\+84/, '0');
}

export function isDuplicatePhone(
  contacts: EmergencyContact[],
  phone: string,
  ignoreId?: string,
): boolean {
  const target = normalizePhone(phone);
  return contacts.some((c) => c.id !== ignoreId && normalizePhone(c.phone) === target);
}
