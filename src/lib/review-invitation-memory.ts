import { authStorage } from '@/lib/storage';

const key = (userId: string, invitationId: string) => `review-shown.${userId}.${invitationId}`;

/** Store only recipient-scoped invitation IDs, never review text or credentials. */
export async function wasReviewShown(userId: string, invitationId: string): Promise<boolean> {
  return (await authStorage.getItem(key(userId, invitationId))) === '1';
}

export async function rememberReviewShown(userId: string, invitationId: string): Promise<void> {
  await authStorage.setItem(key(userId, invitationId), '1');
}
