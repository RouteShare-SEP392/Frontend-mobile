/** Sender id of the signed-in user in mock conversations. */
export const ME = 'me';

export interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  /** ISO datetime. */
  createdAt: string;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  bookingId: string;
  tripCode: string;
  routeLabel: string;
  participant: {
    id: string;
    name: string;
    initials: string;
    role: 'DRIVER' | 'PASSENGER';
  };
  /** Oldest → newest. */
  messages: ChatMessage[];
}
