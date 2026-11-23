import React, { useEffect, useState } from 'react';
import { AppState, Modal, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { useIsFocused, useRouter } from 'expo-router';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { ACK_REVIEW_INVITATION, MY_REVIEW_INVITATIONS } from '@/graphql/queries/review.queries';
import type { ReviewOpportunity } from '@/types/review';
import { PassengerReviewModal } from './passenger-review-modal';
import { rememberReviewShown, wasReviewShown } from '@/lib/review-invitation-memory';
const shown = new Set<string>();
export function markReviewShown(userId: string, invitationId: string) {
  shown.add(`${userId}:${invitationId}`);
  void rememberReviewShown(userId, invitationId);
}
function Content({ userId, bookingId }: { userId: string; bookingId?: string }) {
  const client = useApolloClient(),
    router = useRouter();
  const [open, setOpen] = useState<ReviewOpportunity | null>(null);
  const [closedSignature, setClosedSignature] = useState<string | null>(null);
  const query = useQuery<{ myReviewInvitations: ReviewOpportunity[] }>(MY_REVIEW_INVITATIONS, {
    variables: { bookingId },
    fetchPolicy: 'no-cache',
  });
  const [recovered, setRecovered] = useState<{
    source: ReviewOpportunity[] | undefined;
    items: ReviewOpportunity[];
  } | null>(null);
  const received = query.data?.myReviewInvitations;
  useEffect(() => {
    let cancelled = false;
    void Promise.all(
      (received ?? []).map(async (item) => {
        if (item.invitationId && (await wasReviewShown(userId, item.invitationId)) && !cancelled) {
          shown.add(`${userId}:${item.invitationId}`);
          // One recovery attempt per query result/mount, never an unbounded retry loop.
          void client
            .mutate({
              mutation: ACK_REVIEW_INVITATION,
              variables: { invitationId: item.invitationId },
            })
            .catch(() => {});
        }
        return item;
      }),
    ).then((items) => {
      if (!cancelled) setRecovered({ source: received, items });
    });
    return () => {
      cancelled = true;
    };
  }, [received, userId, client]);
  const items = (recovered?.source === received ? (recovered?.items ?? []) : []).filter(
    (i) =>
      (!bookingId || i.bookingId === bookingId) &&
      !shown.has(`${userId}:${i.invitationId}`) &&
      !shown.has(`${userId}:trip:${i.tripId}`),
  );
  const signature = items.map((i) => i.invitationId).join('|');
  const next = open ?? (signature !== closedSignature ? items[0] : undefined);
  if (!next) return null;
  const close = () => {
    setOpen(null);
    setClosedSignature(signature);
  };
  const markShown = () => {
    setOpen(next);
    const displayed =
      next.role === 'DRIVER' ? items.filter((i) => i.tripId === next.tripId) : [next];
    if (next.role === 'DRIVER') shown.add(`${userId}:trip:${next.tripId}`);
    for (const i of displayed) {
      if (!i.invitationId) continue;
      const key = `${userId}:${i.invitationId}`;
      if (shown.has(key)) continue;
      markReviewShown(userId, i.invitationId);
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
      <View className="flex-1 justify-center bg-ink/40 px-5">
        <View className="bg-surface rounded-3xl p-5">
          <Text className="text-xl font-bold text-ink">Đánh giá khách sau chuyến đi</Text>
          <Text className="text-muted mt-3">
            Bạn có thể đánh giá riêng từng người đặt chỗ, hoặc để sau.
          </Text>
          <Button
            fullWidth
            onPress={() => {
              close();
              router.push({ pathname: '/trip-reviews', params: { tripId: next.tripId } });
            }}
            className="mt-4"
          >
            Đánh giá khách
          </Button>
          <Button variant="ghost" fullWidth onPress={close} className="mt-2">
            Để sau
          </Button>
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
