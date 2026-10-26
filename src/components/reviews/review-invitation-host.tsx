import React, { useEffect, useState } from 'react';
import { AppState, Modal, Pressable, Text, View } from 'react-native';
import { useIsFocused, useRouter } from 'expo-router';
import { useApolloClient } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { ACK_REVIEW_INVITATION, MY_REVIEW_INVITATIONS } from '@/graphql/queries/review.queries';
import type { ReviewOpportunity } from '@/types/review';
import { PassengerReviewModal } from './passenger-review-modal';
const shown = new Set<string>();
export function markReviewShown(userId: string, invitationId: string) {
  shown.add(`${userId}:${invitationId}`);
}
function Content({ userId, bookingId }: { userId: string; bookingId?: string }) {
  const client = useApolloClient(),
    router = useRouter();
  const [items, setItems] = useState<ReviewOpportunity[]>([]);
  useEffect(() => {
    let stopped = false;
    void client
      .query<{ myReviewInvitations: ReviewOpportunity[] }>({
        query: MY_REVIEW_INVITATIONS,
        fetchPolicy: 'no-cache',
      })
      .then(({ data }) => {
        if (!stopped)
          setItems(
            (data?.myReviewInvitations ?? []).filter(
              (i) =>
                (!bookingId || i.bookingId === bookingId) &&
                !shown.has(`${userId}:${i.invitationId}`) &&
                !shown.has(`${userId}:trip:${i.tripId}`),
            ),
          );
      })
      .catch(() => {});
    return () => {
      stopped = true;
    };
  }, [client, userId, bookingId]);
  const next = items[0];
  if (!next) return null;
  const close = () => setItems([]);
  const markShown = () => {
    const displayed =
      next.role === 'DRIVER' ? items.filter((i) => i.tripId === next.tripId) : [next];
    if (next.role === 'DRIVER') shown.add(`${userId}:trip:${next.tripId}`);
    for (const i of displayed) {
      const key = `${userId}:${i.invitationId}`;
      if (shown.has(key)) continue;
      shown.add(key);
      if (i.invitationId)
        void client
          .mutate({ mutation: ACK_REVIEW_INVITATION, variables: { invitationId: i.invitationId } })
          .catch(() => {});
    }
  };
  if (next.role === 'PASSENGER')
    return (
      <PassengerReviewModal
        key={next.bookingId}
        opportunity={next}
        onShown={markShown}
        onClose={close}
      />
    );
  return (
    <Modal visible transparent animationType="fade" onShow={markShown} onRequestClose={close}>
      <View className="flex-1 justify-center bg-black/40 px-5">
        <View className="bg-white rounded-3xl p-5">
          <Text className="text-xl font-bold text-ink">Đánh giá khách sau chuyến đi</Text>
          <Text className="text-muted mt-3">
            Bạn có thể đánh giá riêng từng người đặt chỗ, hoặc để sau.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              close();
              router.push({ pathname: '/trip-reviews', params: { tripId: next.tripId } });
            }}
            className="min-h-11 justify-center items-center bg-brand-700 rounded-xl mt-4 p-3"
          >
            <Text className="text-white font-bold">Đánh giá khách</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={close}
            className="min-h-11 justify-center items-center mt-2"
          >
            <Text className="text-muted">Để sau</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
export function ReviewInvitationHost({
  enabled = true,
  bookingId,
}: {
  enabled?: boolean;
  bookingId?: string;
}) {
  const { user } = useAuth();
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  return enabled && focused && active && user ? (
    <Content key={`${user.id}:${bookingId ?? 'home'}`} userId={user.id} bookingId={bookingId} />
  ) : null;
}
