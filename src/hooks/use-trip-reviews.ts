import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { useIsFocused } from 'expo-router';
import {
  ACK_REVIEW_INVITATION,
  SUBMIT_DRIVER_REVIEWS,
  TRIP_REVIEW_CANDIDATES,
} from '@/graphql/queries/review.queries';
import { journeyError } from '@/lib/journey-errors';
import { refreshReviewViews } from '@/lib/refresh-review-views';
import { canSubmitReview, needsReviewReason } from '@/lib/review-rules';
import { EMPTY_REVIEW, type ReviewDraft, type ReviewOpportunity } from '@/types/review';
import { useAuth } from '@/context/auth.context';
import { rememberReviewShown } from '@/lib/review-invitation-memory';

/** Manages driver review candidates, draft state, invitation acknowledgements, and batch submission. */
export function useTripReviews(tripId: string) {
  const { user } = useAuth();
  const client = useApolloClient();
  const focused = useIsFocused();
  const query = useQuery<{ tripReviewCandidates: ReviewOpportunity[] }>(TRIP_REVIEW_CANDIDATES, {
    variables: { tripId },
    fetchPolicy: 'no-cache',
  });
  const [drafts, setDrafts] = useState<Record<string, ReviewDraft>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lock = useRef(false);
  const acknowledged = useRef(new Set<string>());

  const items = query.data?.tripReviewCandidates;

  useEffect(() => {
    if (!focused || AppState.currentState !== 'active') return;
    for (const item of items ?? []) {
      if (!item.invitationId || acknowledged.current.has(item.invitationId)) continue;
      acknowledged.current.add(item.invitationId);
      if (user) void rememberReviewShown(user.id, item.invitationId);
      void client
        .mutate({ mutation: ACK_REVIEW_INVITATION, variables: { invitationId: item.invitationId } })
        .catch(() => {
          acknowledged.current.delete(item.invitationId!);
        });
    }
  }, [items, focused, client, user]);

  const setDraft = (bookingId: string, draft: ReviewDraft) => {
    setDrafts((old) => ({ ...old, [bookingId]: draft }));
  };

  const getDraft = (bookingId: string) => drafts[bookingId] ?? EMPTY_REVIEW;

  const eligible = (items ?? []).filter((i) => i.canReview);
  const missingReason = eligible.filter(
    (i) => drafts[i.bookingId] && needsReviewReason(drafts[i.bookingId]),
  );
  const entries = eligible
    .filter((i) => drafts[i.bookingId]?.rating)
    .map((i) => ({
      bookingId: i.bookingId,
      ...drafts[i.bookingId],
      comment: drafts[i.bookingId].comment.trim() || undefined,
    }));

  const submit = async () => {
    if (lock.current || !entries.length || missingReason.length) return;
    if (entries.some((entry) => !canSubmitReview({ ...entry, comment: entry.comment ?? '' }))) {
      setError('Vui lòng chọn từ 1 đến 5 sao và nhập nhận xét tối đa 500 ký tự.');
      return;
    }
    if (entries.length > 50) {
      setError('Mỗi lần gửi tối đa 50 đánh giá. Hãy bỏ bớt lựa chọn rồi gửi phần còn lại sau.');
      return;
    }
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      await client.mutate({
        mutation: SUBMIT_DRIVER_REVIEWS,
        variables: { input: { tripId, entries } },
      });
      setDrafts({});
      void refreshReviewViews(client);
      await query.refetch().catch(() => {
        setError('Đã gửi đánh giá. Chưa tải lại được danh sách, vui lòng thử tải lại.');
      });
    } catch (e) {
      setError(journeyError(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  return {
    items,
    loading: query.loading,
    queryError: query.error,
    refetch: () => query.refetch().catch(() => {}),
    getDraft,
    setDraft,
    busy,
    error,
    missingReason,
    entriesCount: entries.length,
    hasReviewable: !!items?.some((i) => i.canReview),
    submit,
  };
}
