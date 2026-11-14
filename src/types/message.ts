/** Local sender key reserved for the chat UI; no conversations are preloaded. */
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
    avatarUrl?: string | null;
    /** Shown as the header call button only when present. */
    phone?: string | null;
  };
  /** Driver's vehicle, e.g. "51H-123.45 · Toyota Vios Trắng"; header falls back to trip code + route. */
  vehicleLabel?: string | null;
  /** Oldest → newest. */
  messages: ChatMessage[];
}
