import { gql } from '@apollo/client';

export interface BookingChatMessage {
  id: string;
  position: string;
  senderId: string | null;
  body: string | null;
  milestone: string | null;
  createdAt: string;
}

export interface BookingChatPage {
  conversationId: string;
  canSend: boolean;
  accessRemainingMs: number | null;
  sendRemainingMs: number | null;
  counterpartName: string;
  counterpartAvatarUrl?: string | null;
  counterpartIsDriver?: boolean | null;
  departureTime: string | null;
  plannedPickupTime: string | null;
  approvedWeekdays?: number[] | null;
  pickupLabel?: string | null;
  dropoffLabel?: string | null;
  unreadCount: number;
  nextCursor: string | null;
  messages: BookingChatMessage[];
}

const CHAT_MESSAGE_FIELDS = gql`
  fragment BookingChatMessageFields on BookingChatMessage {
    id
    position
    senderId
    body
    milestone
    createdAt
  }
`;

export const BOOKING_CHAT_HISTORY = gql`
  query BookingChatHistory($bookingId: ID!, $first: Int = 20, $before: String, $after: String) {
    bookingChatHistory(bookingId: $bookingId, first: $first, before: $before, after: $after) {
      conversationId
      canSend
      accessRemainingMs
      sendRemainingMs
      counterpartName
      counterpartAvatarUrl
      counterpartIsDriver
      departureTime
      plannedPickupTime
      unreadCount
      nextCursor
      messages {
        ...BookingChatMessageFields
      }
    }
  }
  ${CHAT_MESSAGE_FIELDS}
`;

export const ENROLLMENT_CHAT_HISTORY = gql`
  query EnrollmentChatHistory($bookingId: ID!, $first: Int = 20, $before: String, $after: String) {
    bookingChatHistory: enrollmentChatHistory(
      enrollmentId: $bookingId
      first: $first
      before: $before
      after: $after
    ) {
      conversationId
      canSend
      accessRemainingMs
      sendRemainingMs
      counterpartName
      counterpartAvatarUrl
      counterpartIsDriver
      approvedWeekdays
      pickupLabel
      dropoffLabel
      unreadCount
      nextCursor
      messages {
        ...BookingChatMessageFields
      }
    }
  }
  ${CHAT_MESSAGE_FIELDS}
`;

export const SEND_BOOKING_CHAT_MESSAGE = gql`
  mutation SendBookingChatMessage($conversationId: ID!, $clientRequestId: ID!, $text: String!) {
    sendBookingChatMessage(
      conversationId: $conversationId
      clientRequestId: $clientRequestId
      text: $text
    ) {
      ...BookingChatMessageFields
    }
  }
  ${CHAT_MESSAGE_FIELDS}
`;

export const MARK_BOOKING_CHAT_READ = gql`
  mutation MarkBookingChatRead($conversationId: ID!, $throughMessageId: ID!) {
    markBookingChatRead(conversationId: $conversationId, throughMessageId: $throughMessageId)
  }
`;

export function mergeBookingChatMessages(
  current: readonly BookingChatMessage[],
  incoming: readonly BookingChatMessage[],
): BookingChatMessage[] {
  const byId = new Map(current.map((message) => [message.id, message]));
  incoming.forEach((message) => byId.set(message.id, message));
  return [...byId.values()].sort(
    (first, second) =>
      first.position.length - second.position.length ||
      (first.position < second.position ? -1 : first.position > second.position ? 1 : 0),
  );
}
