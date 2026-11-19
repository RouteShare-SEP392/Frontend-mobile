import { useQuery } from '@apollo/client/react';
import {
  BOOKING_CHAT_HISTORY,
  ENROLLMENT_CHAT_HISTORY,
  type BookingChatPage,
} from './booking-chat-api';
import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

export function BookingChatLink({
  bookingId,
  label = 'Nhắn tin',
}: {
  bookingId: string;
  label?: string;
}) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-11 justify-center self-start px-3"
      onPress={() => router.push({ pathname: '/booking-chat', params: { bookingId } })}
    >
      <Text className="font-semibold text-primary">{label}</Text>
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
      className="min-h-11 justify-center"
      onPress={() => router.push({ pathname: '/booking-chat', params: { enrollmentId } })}
    >
      <Text className="font-semibold text-primary">
        {page.canSend ? 'Nhắn tin' : 'Xem tin nhắn'}
      </Text>
    </Pressable>
  );
}
