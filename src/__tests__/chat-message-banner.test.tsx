import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import { ChatMessageBanner } from '../components/notifications/chat-message-banner';
import {
  beginChatSession,
  dispatchForegroundChat,
} from '../features/booking-chat/chat-notification-state';

const mockPush = jest.fn();
const account = 'aefdef34-1134-4378-8de7-b358de0393dc';
const id = 'b0c5e834-af04-483e-8735-44cd140704ed';
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/context/auth.context', () => ({
  useAuth: () => ({ user: { id: 'aefdef34-1134-4378-8de7-b358de0393dc' } }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0 }) }));

beforeEach(() => {
  jest.useFakeTimers();
  beginChatSession(null);
  beginChatSession(account);
  mockPush.mockClear();
});
afterEach(() => {
  jest.useRealTimers();
});

it('opens only the selected conversation after an explicit tap', async () => {
  const screen = await render(<ChatMessageBanner />);
  await act(async () => {
    dispatchForegroundChat(account, {
      recipientId: account,
      messageId: id,
      target: { kind: 'BOOKING', id },
    });
  });
  expect(mockPush).not.toHaveBeenCalled();
  fireEvent.press(screen.getByText('Bạn có tin nhắn mới'));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/booking-chat', params: { bookingId: id } });
});

it('dismisses after five seconds and clears on account changes', async () => {
  const screen = await render(<ChatMessageBanner />);
  await act(async () => {
    dispatchForegroundChat(account, {
      recipientId: account,
      messageId: id,
      target: { kind: 'ENROLLMENT', id },
    });
  });
  await act(async () => {
    jest.advanceTimersByTime(5000);
  });
  expect(screen.queryByText('Bạn có tin nhắn mới')).toBeNull();
  await act(async () => {
    dispatchForegroundChat(account, {
      recipientId: account,
      messageId: account,
      target: { kind: 'ENROLLMENT', id },
    });
  });
  await act(async () => {
    beginChatSession(null);
  });
  expect(screen.queryByText('Bạn có tin nhắn mới')).toBeNull();
});
