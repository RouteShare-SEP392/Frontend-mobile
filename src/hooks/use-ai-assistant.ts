import { gql } from '@apollo/client';
import { randomUUID } from 'expo-crypto';
import { useRef, useState } from 'react';
import { apolloClient } from '@/graphql/apollo-client';

const CONVERSATION = gql`
  fragment AssistantConversationFields on AssistantConversation {
    id
    messages {
      id
      role
      text
    }
    choiceId
    placeChoices {
      placeId
      label
    }
    criteria {
      pickupText
      destinationText
      departureText
      seatsNeeded
    }
    resultSetId
    results {
      tripId
      plannedPickupTime
      availableSeatsOnSegment
      estimatedTotalAmount
    }
  }
`;

const OPEN = gql`
  mutation OpenAssistantConversation {
    openAssistantConversation {
      ...AssistantConversationFields
    }
  }
  ${CONVERSATION}
`;

const SEND = gql`
  mutation SendAssistantTurn($input: AssistantTurnInput!) {
    sendAssistantTurn(input: $input) {
      status
      retryAfter
      conversation {
        ...AssistantConversationFields
      }
    }
  }
  ${CONVERSATION}
`;

type Message = { id: string; role: 'user' | 'assistant'; text: string };
type Choice = { placeId: string; label: string };
type Criteria = {
  pickupText?: string;
  destinationText?: string;
  departureText?: string;
  seatsNeeded?: number;
};
type Match = {
  tripId: string;
  plannedPickupTime: string;
  availableSeatsOnSegment: number;
  estimatedTotalAmount?: string | null;
};
type Conversation = {
  id: string;
  messages: Message[];
  choiceId?: string | null;
  placeChoices?: Choice[] | null;
  criteria?: Criteria | null;
  resultSetId?: string | null;
  results?: Match[] | null;
};
type Turn = { text: string } | { choiceId: string; placeId: string };
type TurnResult = { status: string; retryAfter?: number; conversation?: Conversation };

let active: { owner: string; conversation: Conversation } | undefined;
let accountRevision = 0;

export function clearAiAssistantSession() {
  accountRevision += 1;
  active = undefined;
}

export function useAiAssistant(owner: string) {
  const initial = active?.owner === owner ? active.conversation : undefined;
  const session = useRef(initial);
  const pending = useRef<{ messageId: string; fingerprint: string } | undefined>(undefined);
  const inProgress = useRef(false);
  const [conversation, setConversation] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function open() {
    const { data } = await apolloClient.mutate<{ openAssistantConversation: Conversation }>({
      mutation: OPEN,
      fetchPolicy: 'no-cache',
    });
    if (!data?.openAssistantConversation) throw new Error('Missing assistant conversation');
    return data.openAssistantConversation;
  }

  function save(next: Conversation) {
    session.current = next;
    active = { owner, conversation: next };
    setConversation(next);
  }

  async function perform(operation: (revision: number) => Promise<boolean>) {
    if (!owner || inProgress.current) return false;
    inProgress.current = true;
    const revision = accountRevision;
    setBusy(true);
    setError(undefined);
    try {
      return await operation(revision);
    } catch {
      if (revision === accountRevision) {
        setError('Không thể kết nối trợ lý AI. Vui lòng thử lại.');
      }
      return false;
    } finally {
      inProgress.current = false;
      setBusy(false);
    }
  }

  async function submit(turn: Turn) {
    return perform(async (revision) => {
      const current = session.current ?? (await open());
      if (revision !== accountRevision) return false;
      save(current);

      const fingerprint = JSON.stringify(turn);
      if (pending.current?.fingerprint !== fingerprint) {
        pending.current = { fingerprint, messageId: randomUUID() };
      }
      const { data } = await apolloClient.mutate<{ sendAssistantTurn: TurnResult }>({
        mutation: SEND,
        fetchPolicy: 'no-cache',
        variables: {
          input: { ...turn, conversationId: current.id, messageId: pending.current.messageId },
        },
      });
      if (revision !== accountRevision) return false;

      const result = data?.sendAssistantTurn;
      if (result?.status === 'OK' && result.conversation) {
        save(result.conversation);
        pending.current = undefined;
        return true;
      }
      const status = result?.status;
      if (status === 'CONFLICT' || status === 'STALE') pending.current = undefined;
      const messages: Record<string, string> = {
        EXPIRED: 'Phiên trò chuyện đã kết thúc. Hãy bắt đầu chat mới.',
        CONFLICT: 'Tin nhắn đã thay đổi. Vui lòng gửi lại.',
        PROCESSING: 'Trợ lý đang xử lý lượt trước. Vui lòng thử lại.',
        STALE: 'Phiên trò chuyện vừa thay đổi. Vui lòng tải lại hoặc bắt đầu chat mới.',
        LIMITED: result?.retryAfter
          ? `Bạn gửi tin quá nhanh. Thử lại sau ${result.retryAfter} giây.`
          : 'Bạn gửi tin quá nhanh. Vui lòng thử lại sau.',
      };
      setError(messages[status ?? ''] ?? 'Trợ lý chưa phản hồi. Vui lòng thử lại.');
      return false;
    });
  }

  function send(text: string) {
    const normalized = text.trim();
    return normalized ? submit({ text: normalized }) : Promise.resolve(false);
  }

  function selectPlace(choiceId: string, placeId: string) {
    return submit({ choiceId, placeId });
  }

  function startNew() {
    return perform(async (revision) => {
      const next = await open();
      if (revision !== accountRevision) return false;
      save(next);
      pending.current = undefined;
      return true;
    });
  }

  return { available: Boolean(owner), conversation, busy, error, send, selectPlace, startNew };
}
