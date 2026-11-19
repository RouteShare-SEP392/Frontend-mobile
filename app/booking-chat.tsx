import { useFocusEffect } from 'expo-router';
import { AppState } from 'react-native';
import { registerFocusedChat, rememberDisplayedChatMessage } from '@/features/booking-chat/chat-notification-state';
import { CircleCheck, CarFront } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View, type ViewToken } from 'react-native';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useAuth } from '@/context/auth.context';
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
import { apolloClient } from '@/graphql/apollo-client';

const MILESTONES: Record<string, string> = {
  BOOKING_CONFIRMED: 'Lượt đặt đã được xác nhận',
  TRIP_STARTED: 'Tài xế đã bắt đầu chuyến đi',
};

export default function BookingChatScreen() {
  const { bookingId, enrollmentId } = useLocalSearchParams<{ bookingId?: string; enrollmentId?: string }>();
  const { user } = useAuth();
  const subjectId = enrollmentId ?? bookingId;
  return <BookingChatContent key={`${user?.id}:${subjectId}:${!!enrollmentId}`} bookingId={subjectId} userId={user?.id} enrollment={!!enrollmentId} />;
}

function BookingChatContent({ bookingId, userId, enrollment }: { bookingId?: string; userId?: string; enrollment: boolean }) {
  const historyQuery = enrollment ? ENROLLMENT_CHAT_HISTORY : BOOKING_CHAT_HISTORY;
  const router = useRouter();
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const { data, error, refetch } = useQuery<{ bookingChatHistory: BookingChatPage }>(
    historyQuery,
    { variables: { bookingId }, skip: !bookingId || !userId, fetchPolicy: 'no-cache' },
  );
  const page = data?.bookingChatHistory;
  const [active, setActive] = useState(AppState.currentState === 'active');
  const [focused, setFocused] = useState(false);
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
  useEffect(() => {
    const listener = AppState.addEventListener('change', state => setActive(state === 'active'));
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
  const visibleChanged = useRef(({ viewableItems }: { viewableItems: ViewToken<BookingChatMessage>[] }) => {
    const newest = mergeBookingChatMessages([], viewableItems.map(item => item.item)).at(-1);
    if (newest) setVisible(newest);
  });
  const visibility = useRef({ itemVisiblePercentThreshold: 60 });

  useEffect(() => {
    if (!page) return;
    if (!latest.current) latest.current = page.messages[0]?.position;
    setMessages(current => mergeBookingChatMessages(current, page.messages));
    if (!firstPage.current) {
      firstPage.current = true;
      setOlder(page.nextCursor);
    }
  }, [page]);

  useEffect(() => {
    if (!page) return;
    const readTimer = page.accessRemainingMs == null ? undefined : setTimeout(() => {
      setExpired(true);
      setMessages([]);
      setDraft('');
      setPending(undefined);
    }, Math.max(0, page.accessRemainingMs));
    const sendTimer = page.sendRemainingMs == null || !page.canSend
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
            setMessages(current => mergeBookingChatMessages(current, batch.messages));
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
    return registerFocusedChat(userId, { kind: enrollment ? 'ENROLLMENT' : 'BOOKING', id: bookingId }, refresh);
  }, [active, focused, userId, bookingId, enrollment, expired, error, refresh]);

  useBookingChatUpdates(bookingId && userId && page && !expired && focused ? bookingId : undefined, refresh, enrollment);

  useEffect(() => {
    if (!visible || !page?.conversationId || error || expired || !active || !focused) return;
    void mark({ variables: { conversationId: page.conversationId, throughMessageId: visible.id } }).catch(() => {});
  }, [visible, page?.conversationId, error, expired, active, focused, userId, mark]);

  useEffect(() => {
    if (!active || !focused || !userId || !visible || error || expired) return;
    for (const message of messages) {
      if (message.position.length < visible.position.length ||
          (message.position.length === visible.position.length && message.position <= visible.position)) {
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
        setMessages(current => mergeBookingChatMessages(current, next.messages));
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
      const result = await send({ variables: { conversationId: page.conversationId, clientRequestId: id, text } });
      const saved = (result.data as { sendBookingChatMessage?: BookingChatMessage } | undefined)?.sendBookingChatMessage;
      if (saved && alive.current) setMessages(current => mergeBookingChatMessages(current, [saved]));
      setPending(undefined);
      setDraft('');
    } catch {
      setFailure('Không gửi được tin nhắn.');
      refresh();
    } finally {
      pendingSend.current = false;
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-background">
      <ScreenHeader title={!error && !expired && page ? page.counterpartName : "Tin nhắn"} onBack={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')} />
      {error || expired || !bookingId || !userId ? (
        <Text className="p-4">Không xem được cuộc trò chuyện.</Text>
      ) : !page ? (
        <Text className="p-4">Đang tải tin nhắn…</Text>
      ) : (
        <>
          <Text className="px-4 py-2 text-muted-foreground">
            {enrollment
              ? ['Lịch định kỳ', ...(page.approvedWeekdays ?? []).map(day => day === 0 ? 'Chủ nhật' : `Thứ ${day + 1}`)].join(' · ')
              : page.departureTime && page.plannedPickupTime
                ? `Chuyến ${new Date(page.departureTime).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })} · Đón lúc ${new Date(page.plannedPickupTime).toLocaleTimeString('vi-VN', {
                    timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit',
                  })}`
                : null}
          </Text>
          <FlatList
            inverted
            data={messages.slice().reverse()}
            keyExtractor={item => item.id}
            viewabilityConfig={visibility.current}
            onViewableItemsChanged={visibleChanged.current}
            onEndReached={() => void loadOlder()}
            renderItem={({ item }) => item.milestone ? (
              <View className="flex-row items-center justify-center gap-2 px-4 py-3"
                accessible accessibilityLabel={MILESTONES[item.milestone] ?? 'Cập nhật chuyến đi'}>
                <Icon icon={item.milestone === 'BOOKING_CONFIRMED' ? CircleCheck : CarFront} size="sm" tone="muted" />
                <Text className="shrink text-center text-muted-foreground">{MILESTONES[item.milestone] ?? ''}</Text>
              </View>
            ) : (
              <Text className={`m-2 rounded-xl p-3 ${item.senderId === userId ? 'self-end bg-primary text-white' : 'self-start bg-muted'}`}>
                {item.body}
              </Text>
            )}
          />
          {failure ? <Text className="px-4 text-destructive">{failure}</Text> : null}
          {page.canSend && !sendClosed ? (
            <View className="gap-2 p-4">
              <Pressable disabled={!!pending} onPress={() => setDraft(enrollment ? 'Mình muốn trao đổi về lịch định kỳ.' : 'Tôi đã đến điểm đón')}>
                <Text className="text-primary">{enrollment ? 'Trao đổi về lịch' : 'Tôi đã đến điểm đón'}</Text>
              </Pressable>
              <View className="flex-row items-center gap-3">
                <TextInput
                  className="flex-1 rounded-xl border border-border px-3 py-2"
                  placeholder="Nhập tin nhắn"
                  value={pending?.text ?? draft}
                  onChangeText={setDraft}
                  editable={!pending}
                  maxLength={2000}
                  multiline
                />
                <Pressable accessibilityRole="button" disabled={sending || !(pending?.text ?? draft.trim())} onPress={() => void submit()}>
                  <Text className="font-semibold text-primary">{sending ? 'Đang gửi' : pending ? 'Thử lại' : 'Gửi'}</Text>
                </Pressable>
              </View>
            </View>
          ) : <Text className="p-4 text-center">Cuộc trò chuyện đã đóng</Text>}
        </>
      )}
    </KeyboardAvoidingView>
  );
}
