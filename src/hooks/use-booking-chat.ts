import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type ViewToken } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useMutation } from '@apollo/client/react';
import { randomUUID } from 'expo-crypto';
import { apolloClient } from '@/graphql/apollo-client';
import {
  registerFocusedChat,
  rememberDisplayedChatMessage,
} from '@/features/booking-chat/chat-notification-state';
import {
  BOOKING_CHAT_HISTORY,
  ENROLLMENT_CHAT_HISTORY,
  MARK_BOOKING_CHAT_READ,
  SEND_BOOKING_CHAT_MESSAGE,
  mergeBookingChatMessages,
  type BookingChatMessage,
  type BookingChatPage,
} from '@/features/booking-chat/booking-chat-api';
import { useBookingChatUpdates } from '@/features/booking-chat/use-booking-chat-updates';

export const CHAT_VIEWABILITY = { itemVisiblePercentThreshold: 60 };

export function useBookingChat({
  bookingId,
  userId,
  enrollment,
}: {
  bookingId?: string;
  userId?: string;
  enrollment: boolean;
}) {
  const historyQuery = enrollment ? ENROLLMENT_CHAT_HISTORY : BOOKING_CHAT_HISTORY;
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const [page, setPage] = useState<BookingChatPage>();
  const [error, setError] = useState<unknown>();
  const [active, setActive] = useState(AppState.currentState === 'active');
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => setActive(state === 'active'));
    return () => listener.remove();
  }, []);
  const [expired, setExpired] = useState(false);
  const [sendClosed, setSendClosed] = useState(false);
  const [messages, setMessages] = useState<BookingChatMessage[]>([]);
  const [older, setOlder] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<{ id: string; text: string }>();
  const [failure, setFailure] = useState('');
  const pendingSend = useRef(false);
  const paging = useRef(false);
  const latest = useRef<string | undefined>(undefined);
  const refreshing = useRef(false);
  const refreshQueued = useRef(false);
  const firstPage = useRef(false);
  const [send, { loading: sending }] = useMutation(SEND_BOOKING_CHAT_MESSAGE);
  const [mark] = useMutation(MARK_BOOKING_CHAT_READ);
  const [visible, setVisible] = useState<BookingChatMessage>();
  const visibleChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken<BookingChatMessage>[] }) => {
      const newest = mergeBookingChatMessages(
        [],
        viewableItems.map((item) => item.item),
      ).at(-1);
      if (newest) setVisible(newest);
    },
    [],
  );

  const refetch = useCallback(async () => {
    if (!bookingId || !userId) return;
    try {
      const response = await apolloClient.query<{ bookingChatHistory: BookingChatPage }>({
        query: historyQuery,
        variables: { bookingId },
        fetchPolicy: 'no-cache',
      });
      const next = response.data?.bookingChatHistory;
      if (!next || !alive.current) return;
      setPage(next);
      setError(undefined);
      if (!latest.current) latest.current = next.messages[0]?.position;
      setMessages((current) => mergeBookingChatMessages(current, next.messages));
      if (!firstPage.current) {
        firstPage.current = true;
        setOlder(next.nextCursor);
      }
    } catch (failure) {
      if (alive.current) setError(failure);
      throw failure;
    }
  }, [bookingId, userId, historyQuery]);

  useEffect(() => {
    void refetch().catch(() => {});
  }, [refetch]);

  useEffect(() => {
    if (!page) return;
    const readTimer =
      page.accessRemainingMs == null
        ? undefined
        : setTimeout(
            () => {
              setExpired(true);
              setMessages([]);
              setDraft('');
              setPending(undefined);
            },
            Math.max(0, page.accessRemainingMs),
          );
    const sendTimer =
      page.sendRemainingMs == null || !page.canSend
        ? undefined
        : setTimeout(() => setSendClosed(true), Math.max(0, page.sendRemainingMs));
    return () => {
      clearTimeout(readTimer);
      clearTimeout(sendTimer);
    };
  }, [page]);

  const refresh = useCallback(() => {
    if (!bookingId) return;
    if (refreshing.current) {
      refreshQueued.current = true;
      return;
    }
    refreshing.current = true;
    void (async () => {
      try {
        do {
          refreshQueued.current = false;
          let after = latest.current ?? '0';
          let nextCursor: string | null;
          do {
            const response = await apolloClient.query<{ bookingChatHistory: BookingChatPage }>({
              query: historyQuery,
              variables: { bookingId, after },
              fetchPolicy: 'no-cache',
            });
            const batch = response.data?.bookingChatHistory;
            if (!batch || !alive.current) break;
            setMessages((current) => mergeBookingChatMessages(current, batch.messages));
            latest.current = batch.messages.at(-1)?.position ?? latest.current;
            nextCursor = batch.nextCursor;
            if (!nextCursor) break;
            after = nextCursor;
          } while (true);
          await refetch();
        } while (refreshQueued.current);
      } catch {
        await refetch().catch(() => {});
      } finally {
        refreshing.current = false;
      }
    })();
  }, [bookingId, historyQuery, refetch]);
  useEffect(() => {
    if (!active || !focused || !userId || !bookingId || expired || error) return;
    return registerFocusedChat(
      userId,
      { kind: enrollment ? 'ENROLLMENT' : 'BOOKING', id: bookingId },
      refresh,
    );
  }, [active, focused, userId, bookingId, enrollment, expired, error, refresh]);

  useBookingChatUpdates(
    bookingId && userId && page && !expired && focused ? bookingId : undefined,
    refresh,
    enrollment,
  );

  useEffect(() => {
    if (!visible || !page?.conversationId || error || expired || !active || !focused) return;
    void mark({
      variables: { conversationId: page.conversationId, throughMessageId: visible.id },
      refetchQueries: ['MyUnreadChatCount'],
    }).catch(() => {});
  }, [visible, page?.conversationId, error, expired, active, focused, userId, mark]);

  useEffect(() => {
    if (!active || !focused || !userId || !visible || error || expired) return;
    for (const message of messages) {
      if (
        message.position.length < visible.position.length ||
        (message.position.length === visible.position.length &&
          message.position <= visible.position)
      ) {
        rememberDisplayedChatMessage(userId, message.id);
      }
    }
  }, [active, focused, userId, visible, messages, error, expired]);

  const loadOlder = async () => {
    if (!older || !bookingId || paging.current) return;
    paging.current = true;
    try {
      const result = await apolloClient.query<{ bookingChatHistory: BookingChatPage }>({
        query: historyQuery,
        variables: { bookingId, before: older },
        fetchPolicy: 'no-cache',
      });
      const next = result.data?.bookingChatHistory;
      if (next && alive.current) {
        setMessages((current) => mergeBookingChatMessages(current, next.messages));
        setOlder(next.nextCursor);
      }
    } catch {
      setFailure('Không thể tải tin nhắn cũ.');
    } finally {
      paging.current = false;
    }
  };

  const submit = async () => {
    if (!page?.canSend || expired || sendClosed || pendingSend.current) return;
    const text = pending?.text ?? draft.trim();
    if (!text) return;
    const id = pending?.id ?? randomUUID();
    pendingSend.current = true;
    setPending({ id, text });
    setFailure('');
    try {
      const result = await send({
        variables: { conversationId: page.conversationId, clientRequestId: id, text },
      });
      const saved = (result.data as { sendBookingChatMessage?: BookingChatMessage } | undefined)
        ?.sendBookingChatMessage;
      if (saved && alive.current)
        setMessages((current) => mergeBookingChatMessages(current, [saved]));
      setPending(undefined);
      setDraft('');
    } catch {
      setFailure('Không gửi được tin nhắn.');
      refresh();
    } finally {
      pendingSend.current = false;
    }
  };

  return {
    page,
    error,
    expired,
    sendClosed,
    messages,
    draft,
    setDraft,
    pending,
    failure,
    sending,
    visibleChanged,
    loadOlder,
    submit,
  };
}
