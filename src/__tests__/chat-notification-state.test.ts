import {
  rememberDisplayedChatMessage,
  foregroundChatBehavior,
  beginChatSession,
  dispatchForegroundChat,
  parseChatPush,
  registerFocusedChat,
  subscribeChatBanner,
} from '../features/booking-chat/chat-notification-state';

const account = 'aefdef34-1134-4378-8de7-b358de0393dc';
const id = 'b0c5e834-af04-483e-8735-44cd140704ed';
const event = { recipientId: account, messageId: id, target: { kind: 'BOOKING' as const, id } };
beforeEach(() => {
  beginChatSession(null);
  beginChatSession(account);
});

it('refreshes a focused conversation and produces no banner', () => {
  const refresh = jest.fn();
  const banner = jest.fn();
  const off = subscribeChatBanner(banner);
  const close = registerFocusedChat(account, event.target, refresh);
  banner.mockClear();
  expect(dispatchForegroundChat(account, event)).toBe('OPEN_CHAT');
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(banner).not.toHaveBeenCalled();
  close();
  off();
});

it('deduplicates banners and ignores another account push', () => {
  const banner = jest.fn();
  const off = subscribeChatBanner(banner);
  expect(dispatchForegroundChat(account, event)).toBe('OTHER_SCREEN');
  expect(dispatchForegroundChat(account, event)).toBe('IGNORED');
  expect(dispatchForegroundChat(account, { ...event, recipientId: id })).toBe('IGNORED');
  expect(banner).toHaveBeenCalledTimes(1);
  beginChatSession(id);
  expect(dispatchForegroundChat(account, event)).toBe('IGNORED');
  off();
});

it('rejects invalid routing and parses both supported chat payloads', () => {
  expect(
    parseChatPush({
      notificationType: 'booking.chat.message',
      messageId: id,
      recipientId: account,
      bookingId: id,
    }),
  ).toEqual(event);
  expect(
    parseChatPush({
      notificationType: 'enrollment.chat.message',
      messageId: id,
      recipientId: account,
      recurringEnrollmentId: id,
    })?.target.kind,
  ).toBe('ENROLLMENT');
  expect(
    parseChatPush({ notificationType: 'booking.chat.message', bookingId: 'forged' }),
  ).toBeNull();
});

it('silences system presentation for both chat types, including malformed chat routing', () => {
  for (const notificationType of ['booking.chat.message', 'enrollment.chat.message']) {
    expect(foregroundChatBehavior({ notificationType })).toEqual({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    });
  }
  expect(foregroundChatBehavior({ notificationType: 'trip.started' })).toBeNull();
  expect(foregroundChatBehavior(undefined)).toBeNull();
});

it('an old screen cleanup cannot remove a newer focused registration', () => {
  const oldClose = registerFocusedChat(account, event.target, jest.fn());
  const latest = jest.fn();
  const close = registerFocusedChat(account, event.target, latest);
  oldClose();
  expect(dispatchForegroundChat(account, event)).toBe('OPEN_CHAT');
  expect(latest).toHaveBeenCalledTimes(1);
  close();
  expect(dispatchForegroundChat(account, event)).toBe('IGNORED');
});

it('suppresses a delayed push for a message already displayed through the socket', () => {
  rememberDisplayedChatMessage(account, event.messageId);
  expect(dispatchForegroundChat(account, event)).toBe('IGNORED');
});
