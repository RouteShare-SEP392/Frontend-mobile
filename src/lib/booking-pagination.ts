import type { CursorPage } from '@/types/booking-api';

export function appendPage<T extends { id: string }>(
  old: CursorPage<T>,
  next: CursorPage<T>,
): CursorPage<T> {
  const seen = new Set(old.items.map((item) => item.id));
  return { ...next, items: [...old.items, ...next.items.filter((item) => !seen.has(item.id))] };
}
