import { authStorage } from './storage';
const epoch = new Map<string, number>();
let writes: Promise<unknown> = Promise.resolve();
const key = (userId: string) => `boarding-codes.${userId}`;
export const boardingCacheEpoch = (userId: string) => epoch.get(userId) ?? 0;
async function read(userId: string): Promise<Record<string, { code: string; savedAt: number }>> {
  try {
    return JSON.parse((await authStorage.getItem(key(userId))) ?? '{}');
  } catch {
    return {};
  }
}
export async function cachedBoardingCode(
  userId: string,
  bookingId: string,
): Promise<string | null> {
  const item = (await read(userId))[bookingId];
  return item && /^\d{4}$/.test(item.code) && Date.now() - item.savedAt < 86400000
    ? item.code
    : null;
}
export function saveBoardingCode(
  userId: string,
  bookingId: string,
  code: string,
  generation: number,
): Promise<unknown> {
  writes = writes
    .catch(() => {})
    .then(async () => {
      if (boardingCacheEpoch(userId) !== generation || !/^\d{4}$/.test(code)) return;
      const all = await read(userId);
      all[bookingId] = { code, savedAt: Date.now() };
      await authStorage.setItem(
        key(userId),
        JSON.stringify(Object.fromEntries(Object.entries(all).slice(-20))),
      );
    });
  return writes;
}
export function clearBoardingCodes(userId: string, bookingId?: string): Promise<unknown> {
  if (!bookingId) epoch.set(userId, boardingCacheEpoch(userId) + 1);
  writes = writes
    .catch(() => {})
    .then(async () => {
      if (!bookingId) {
        await authStorage.deleteItem(key(userId));
        return;
      }
      const all = await read(userId);
      delete all[bookingId];
      await authStorage.setItem(key(userId), JSON.stringify(all));
    });
  return writes;
}
