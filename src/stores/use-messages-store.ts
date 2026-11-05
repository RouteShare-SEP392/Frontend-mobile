import { create } from 'zustand';
import { Conversation, ME } from '@/types/message';

// No conversations are shown until a chat API supplies them.
interface MessagesState {
  conversations: Conversation[];
  sendMessage: (conversationId: string, content: string) => void;
  markAsRead: (conversationId: string) => void;
}

export const useMessagesStore = create<MessagesState>((set) => ({
  conversations: [],
  sendMessage: (conversationId, content) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  senderId: ME,
                  content,
                  createdAt: new Date().toISOString(),
                  isRead: true,
                },
              ],
            }
          : c,
      ),
    })),
  markAsRead: (conversationId) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId && c.messages.some((m) => !m.isRead)
          ? { ...c, messages: c.messages.map((m) => (m.isRead ? m : { ...m, isRead: true })) }
          : c,
      ),
    })),
}));

export function countUnread(conversation: Conversation): number {
  return conversation.messages.filter((m) => m.senderId !== ME && !m.isRead).length;
}

/** Total unread across all conversations — drives the tab bar badge. */
export function useUnreadMessageCount(): number {
  return useMessagesStore((state) =>
    state.conversations.reduce((sum, c) => sum + countUnread(c), 0),
  );
}
