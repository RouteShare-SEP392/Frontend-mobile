import { useQuery } from '@apollo/client/react';
import {
  BOOKING_CHAT_HISTORY,
  ENROLLMENT_CHAT_HISTORY,
  type BookingChatPage,
} from './booking-chat-api';
import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { ChatBubbleIcon } from '@/components/ui/contact-icons';

export function BookingChatLink({
  bookingId,
  label = 'Nhắn tin',
  iconOnly = false,
}: {
  bookingId: string;
  label?: string;
  iconOnly?: boolean;
}) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      className={
        iconOnly
          ? 'h-11 w-11 shrink-0 items-center justify-center'
          : 'min-h-11 justify-center self-start px-3'
      }
      onPress={() => router.push({ pathname: '/booking-chat', params: { bookingId } })}
    >
      {iconOnly ? <ChatBubbleIcon /> : <Text className="font-semibold text-primary">{label}</Text>}
    </Pressable>
  );
}

export function BookingChatHistoryLink({ bookingId }: { bookingId: string }) {
  const { data, error } = useQuery<{ bookingChatHistory: BookingChatPage }>(BOOKING_CHAT_HISTORY, {
    variables: { bookingId, first: 1 },
    fetchPolicy: 'no-cache',
  });
  const page = data?.bookingChatHistory;
  if (error || !page) return null;
  return (
    <BookingChatLink bookingId={bookingId} label={page.canSend ? 'Nhắn tin' : 'Xem tin nhắn'} />
  );
}

export function EnrollmentChatLink({ enrollmentId }: { enrollmentId: string }) {
  const router = useRouter();
  const { data, error } = useQuery<{ bookingChatHistory: BookingChatPage }>(
    ENROLLMENT_CHAT_HISTORY,
    {
      variables: { bookingId: enrollmentId, first: 1 },
      fetchPolicy: 'no-cache',
    },
  );
  const page = data?.bookingChatHistory;
  if (error || !page) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={page.canSend ? 'Nhắn tin' : 'Xem tin nhắn'}
      className="h-11 w-11 shrink-0 items-center justify-center"
      onPress={() => router.push({ pathname: '/booking-chat', params: { enrollmentId } })}
    >
      <ChatBubbleIcon />
    </Pressable>
  );
}
