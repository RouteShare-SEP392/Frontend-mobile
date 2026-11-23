export type ChatTarget = { kind: 'BOOKING' | 'ENROLLMENT'; id: string };
export type ChatPush = { target: ChatTarget; messageId: string; recipientId: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let account: string | null = null;
let focused: { target: ChatTarget; refresh: () => void } | undefined;
const seen = new Set<string>();
const listeners = new Set<(event: ChatPush | null) => void>();

export function isChatNotification(data: Record<string, unknown> | undefined): boolean {
  return (
    data?.notificationType === 'booking.chat.message' ||
    data?.notificationType === 'enrollment.chat.message'
  );
}

export function foregroundChatBehavior(data: Record<string, unknown> | undefined) {
  if (!isChatNotification(data)) return null;
  return {
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  };
}

export function parseChatPush(data: Record<string, unknown>): ChatPush | null {
  if (!isChatNotification(data)) return null;
  const enrollment = data.notificationType === 'enrollment.chat.message';
  const id = enrollment ? data.recurringEnrollmentId : data.bookingId;
  if (
    ![id, data.messageId, data.recipientId].every(
      (value) => typeof value === 'string' && UUID.test(value),
    )
  )
    return null;
  return {
    target: { kind: enrollment ? 'ENROLLMENT' : 'BOOKING', id: id as string },
    messageId: data.messageId as string,
    recipientId: data.recipientId as string,
  };
}

export function beginChatSession(id: string | null): void {
  if (id === account) return;
  account = id;
  focused = undefined;
  seen.clear();
  clearChatBanner();
}

export function clearChatBanner(): void {
  listeners.forEach((listener) => listener(null));
}
export function subscribeChatBanner(listener: (event: ChatPush | null) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function registerFocusedChat(
  id: string,
  target: ChatTarget,
  refresh: () => void,
): () => void {
  if (id !== account) return () => {};
  const registration = { target, refresh };
  focused = registration;
  clearChatBanner();
  return () => {
    if (focused === registration) focused = undefined;
  };
}

export function rememberDisplayedChatMessage(id: string, messageId: string): void {
  if (account !== id) return;
  seen.add(messageId);
  if (seen.size > 500) seen.delete(seen.values().next().value!);
}

export function dispatchForegroundChat(
  id: string,
  event: ChatPush,
): 'OPEN_CHAT' | 'OTHER_SCREEN' | 'IGNORED' {
  if (account !== id || event.recipientId !== id) return 'IGNORED';
  const duplicate = seen.has(event.messageId);
  rememberDisplayedChatMessage(id, event.messageId);
  if (focused?.target.kind === event.target.kind && focused.target.id === event.target.id) {
    focused.refresh();
    return 'OPEN_CHAT';
  }
  if (duplicate) return 'IGNORED';
  listeners.forEach((listener) => listener(event));
  return 'OTHER_SCREEN';
}
