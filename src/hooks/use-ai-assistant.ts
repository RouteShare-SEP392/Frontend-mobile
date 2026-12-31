import { gql } from '@apollo/client';
import { randomUUID } from 'expo-crypto';
import { useRef, useState } from 'react';
import { apolloClient } from '@/graphql/apollo-client';
import type { BookingStatus } from '@/types';

const CONVERSATION = gql`
  fragment AssistantConversationFields on AssistantConversation {
    destination
    publicationPreview {
      id
      departureTime
      estimatedArrivalTime
      origin
      destination
      originPoint {
        latitude
        longitude
      }
      destinationPoint {
        latitude
        longitude
      }
      route {
        polyline
        distanceMeters
        durationSeconds
      }
      vehicle
      vehicleId
      waypoints {
        label
        latitude
        longitude
      }
      stops {
        plannedArrivalTime
        plannedDepartureTime
      }
      seats
      costPerKm
      bookingPointPolicy
      instantBooking
      luggage
      notes
    }
    chooseTripRole
    awaitingSearchAnswer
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
      pickup {
        label
        detail
        latitude
        longitude
      }
      destination {
        label
        detail
        latitude
        longitude
      }
      departureText
      seatsNeeded
    }
    resultSetId
    results {
      tripId
      plannedPickupTime
      pickupTripLegId
      pickupFraction
      dropoffTripLegId
      dropoffFraction
      availableSeatsOnSegment
      estimatedTotalAmount
      estimatedFareDetails {
        distanceMeters
        costPerKm
        platformFeePercent
        baseAmount
        platformFee
        discountAmount
        roundingAdjustment
      }
      repeatPassengerDiscountPercent
      plannedDropoffTime
      nearestPickupLabel
      driverName
      driverRating
      driverCompletedTrips
      vehicleModel
      vehicleType
      nearestPickupDistanceKm
      routeStops
    }
    bookingReadPrompt {
      id
      scope
    }
    bookingReadPage {
      scope
      nextId
      driverItems {
        tripId
        originLabel
        destinationLabel
        departureTime
        seatsOffered
        status
        isRecurringTrip
      }
      recurringItems {
        id
        pickupLabel
        dropoffLabel
        schedule
        statusLabel
        approved
        upcoming
      }
      items {
        bookingId
        pickupLabel
        dropoffLabel
        plannedPickupTime
        status
        seatsBooked
        isRecurringTrip
      }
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

const GET = gql`
  query GetAssistantConversation($id: ID!) {
    assistantConversation(id: $id) {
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
  pickup?: AssistantRoutePoint | null;
  destination?: AssistantRoutePoint | null;
  departureText?: string;
  seatsNeeded?: number;
};
type AssistantRoutePoint = {
  label: string;
  detail?: string | null;
  latitude: number;
  longitude: number;
};
type Match = {
  tripId: string;
  plannedPickupTime: string;
  pickupTripLegId?: string | null;
  pickupFraction?: string | null;
  dropoffTripLegId?: string | null;
  dropoffFraction?: string | null;
  availableSeatsOnSegment: number;
  estimatedTotalAmount?: string | null;
  estimatedFareDetails?: import('@/types/trip-result').EstimatedFareDetails | null;
  repeatPassengerDiscountPercent?: number | null;
  plannedDropoffTime?: string | null;
  nearestPickupLabel?: string | null;
  driverName?: string | null;
  driverRating?: number | null;
  driverCompletedTrips?: number | null;
  vehicleModel?: string | null;
  vehicleType?: string | null;
  nearestPickupDistanceKm?: number | null;
  routeStops?: string[] | null;
};
type BookingReadScope = 'UPCOMING' | 'HISTORY' | 'RECURRING';
export type BookingReadAction =
  | 'VIEW_UPCOMING'
  | 'VIEW_HISTORY'
  | 'ACCEPT_BOOKING_READ'
  | 'DISMISS_BOOKING_READ'
  | 'NEXT_BOOKINGS';
type BookingReadCard = {
  bookingId: string;
  pickupLabel: string;
  dropoffLabel: string;
  plannedPickupTime: string;
  status: BookingStatus;
  seatsBooked: number;
  isRecurringTrip: boolean;
};
export type PublicationPreview = {
  waypoints?: { label: string; latitude: number; longitude: number }[] | null;
  stops: { plannedArrivalTime: string; plannedDepartureTime: string }[];
  vehicleId?: string | null;
  id: string;
  departureTime: string;
  estimatedArrivalTime: string;
  origin: string;
  destination: string;
  originPoint: { latitude: number; longitude: number };
  destinationPoint: { latitude: number; longitude: number };
  route: { polyline: string; distanceMeters: number; durationSeconds: number };
  vehicle: string;
  seats: number;
  costPerKm: number;
  bookingPointPolicy?: import('@/lib/booking-point-policy').BookingPointPolicy;
  instantBooking: boolean;
  luggage: 'NO_LUGGAGE' | 'SMALL' | 'MEDIUM' | 'LARGE';
  notes?: string;
};

type Conversation = {
  publicationPreview?: PublicationPreview | null;
  destination?: 'PUBLISH' | 'DRIVER_PROFILE' | null;
  chooseTripRole?: boolean | null;
  awaitingSearchAnswer?: boolean;
  id: string;
  messages: Message[];
  choiceId?: string | null;
  placeChoices?: Choice[] | null;
  criteria?: Criteria | null;
  resultSetId?: string | null;
  results?: Match[] | null;
  bookingReadPrompt?: { id: string; scope: BookingReadScope } | null;
  bookingReadPage?: {
    driverItems?:
      | {
          tripId: string;
          originLabel: string;
          destinationLabel: string;
          departureTime: string;
          seatsOffered: number;
          status?: string | null;
          isRecurringTrip: boolean;
        }[]
      | null;
    recurringItems?:
      | {
          id: string;
          pickupLabel: string;
          dropoffLabel: string;
          schedule: string;
          statusLabel: string;
          approved: boolean;
          upcoming: string;
        }[]
      | null;
    scope: BookingReadScope;
    nextId?: string | null;
    items: BookingReadCard[];
  } | null;
};
type Turn =
  | {
      publicationPreviewId: string;
      publicationStop: {
        stopName: string;
        stopAddress: string;
        latitude: number;
        longitude: number;
      };
    }
  | { text: string }
  | { choiceId: string; placeId: string }
  | { action: BookingReadAction; actionId?: string };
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
  const [busyLabel, setBusyLabel] = useState('');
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

  function clearExpired() {
    session.current = undefined;
    if (active?.owner === owner) active = undefined;
    setConversation(undefined);
    pending.current = undefined;
    setError('Phiên trò chuyện đã kết thúc. Hãy tìm chuyến lại.');
  }

  async function validateResult(tripId: string, resultSetId?: string | null) {
    return perform(async (revision) => {
      const current = session.current;
      if (!current || !resultSetId) return false;
      const { data, error: responseError } = await apolloClient.query<{
        assistantConversation: Conversation;
      }>({
        query: GET,
        variables: { id: current.id },
        fetchPolicy: 'no-cache',
        errorPolicy: 'all',
      });
      if (revision !== accountRevision) return false;
      const next = data?.assistantConversation;
      if (!next) {
        if (responseError?.message.includes('Phiên trò chuyện đã kết thúc')) clearExpired();
        else setError('Chưa xác minh được danh sách chuyến. Vui lòng thử lại.');
        return false;
      }
      save(next);
      if (
        next.resultSetId !== resultSetId ||
        next.awaitingSearchAnswer ||
        next.bookingReadPage ||
        next.bookingReadPrompt ||
        !next.results?.some((trip) => trip.tripId === tripId)
      ) {
        setError('Danh sách chuyến đã thay đổi. Hãy chọn lại từ kết quả mới nhất.');
        return false;
      }
      return true;
    });
  }

  async function perform(
    operation: (revision: number) => Promise<boolean>,
    label = 'Đang kiểm tra thông tin…',
  ) {
    if (!owner || inProgress.current) return false;
    inProgress.current = true;
    const revision = accountRevision;
    setBusy(true);
    setBusyLabel(label);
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
    const label =
      'publicationStop' in turn
        ? 'Đang cập nhật tuyến qua điểm dừng…'
        : 'choiceId' in turn
          ? 'Đang kiểm tra địa điểm…'
          : 'action' in turn
            ? 'Đang chuẩn bị thông tin…'
            : /(?:^|\s)đăng\s+(?:(?:một|1)\s+)?chuyến(?=\s|[.!?]|$)/iu.test(turn.text)
              ? 'Đang chuẩn bị thông tin chuyến đi…'
              : 'Đang phân tích yêu cầu…';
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
      if (status === 'EXPIRED') {
        clearExpired();
        return false;
      }
      if (status === 'CONFLICT' || status === 'STALE') pending.current = undefined;
      const messages: Record<string, string> = {
        CONFLICT: 'Tin nhắn đã thay đổi. Vui lòng gửi lại.',
        PROCESSING: 'Trợ lý đang xử lý lượt trước. Vui lòng thử lại.',
        STALE: 'Phiên trò chuyện vừa thay đổi. Vui lòng tải lại hoặc bắt đầu chat mới.',
        LIMITED: result?.retryAfter
          ? `Bạn gửi tin quá nhanh. Thử lại sau ${result.retryAfter} giây.`
          : 'Bạn gửi tin quá nhanh. Vui lòng thử lại sau.',
      };
      setError(messages[status ?? ''] ?? 'Trợ lý chưa phản hồi. Vui lòng thử lại.');
      return false;
    }, label);
  }

  function send(text: string) {
    const normalized = text.trim();
    return normalized ? submit({ text: normalized }) : Promise.resolve(false);
  }

  function selectPlace(choiceId: string, placeId: string) {
    return submit({ choiceId, placeId });
  }

  function sendBookingAction(action: BookingReadAction, actionId?: string) {
    return submit({ action, actionId });
  }

  function startNew() {
    return perform(async (revision) => {
      const next = await open();
      if (revision !== accountRevision) return false;
      save(next);
      pending.current = undefined;
      return true;
    }, 'Đang mở cuộc trò chuyện…');
  }

  return {
    available: Boolean(owner),
    conversation,
    busy,
    busyLabel,
    error,
    send,
    selectPlace,
    addPublicationStop: (
      publicationPreviewId: string,
      location: { label: string; latitude: number; longitude: number },
    ) =>
      submit({
        publicationPreviewId,
        publicationStop: {
          stopName: location.label,
          stopAddress: location.label,
          latitude: location.latitude,
          longitude: location.longitude,
        },
      }),
    sendBookingAction,
    startNew,
    validateResult,
  };
}
