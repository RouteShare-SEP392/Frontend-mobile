import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useApolloClient, useQuery } from '@apollo/client/react';
import {
  ACK_REVIEW_INVITATION,
  SUBMIT_DRIVER_REVIEWS,
  TRIP_REVIEW_CANDIDATES,
} from '@/graphql/queries/review.queries';
import { EMPTY_REVIEW, type ReviewDraft, type ReviewOpportunity } from '@/types/review';
import { DriverReviewRow } from '@/components/reviews/driver-review-row';
import { journeyError } from '@/lib/journey-errors';
import { needsReviewReason } from '@/lib/review-rules';
import { refreshReviewViews } from '@/lib/refresh-review-views';
import { useAuth } from '@/context/auth.context';
function Content({ tripId }: { tripId: string }) {
  const router = useRouter(),
    client = useApolloClient(),
    focused = useIsFocused();
  const query = useQuery<{ tripReviewCandidates: ReviewOpportunity[] }>(TRIP_REVIEW_CANDIDATES, {
    variables: { tripId },
    fetchPolicy: 'no-cache',
  });
  const [drafts, setDrafts] = useState<Record<string, ReviewDraft>>({}),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
  const lock = useRef(false),
    acknowledged = useRef(new Set<string>());
  const items = query.data?.tripReviewCandidates;
  useEffect(() => {
    if (!focused || AppState.currentState !== 'active') return;
    for (const i of items ?? []) {
      if (!i.invitationId || acknowledged.current.has(i.invitationId)) continue;
      acknowledged.current.add(i.invitationId);
      void client
        .mutate({ mutation: ACK_REVIEW_INVITATION, variables: { invitationId: i.invitationId } })
        .catch(() => {});
    }
  }, [items, focused, client]);
  const renderItem = useCallback(
    ({ item }: { item: ReviewOpportunity }) => (
      <DriverReviewRow
        item={item}
        value={drafts[item.bookingId] ?? EMPTY_REVIEW}
        disabled={busy}
        onChange={(v) => setDrafts((old) => ({ ...old, [item.bookingId]: v }))}
      />
    ),
    [drafts, busy],
  );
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
      await query.refetch();
    } catch (e) {
      setError(journeyError(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="px-5 py-3 bg-surface border-b border-border flex-row items-center justify-between">
        <Text className="text-lg font-bold text-ink">Đánh giá khách</Text>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          className="min-h-11 justify-center pl-4"
          onPress={() => router.replace('/(tabs)')}
        >
          <Text className="text-primary font-semibold">Để sau</Text>
        </Pressable>
      </View>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {query.loading && !items ? (
          <ActivityIndicator className="mt-8" />
        ) : query.error ? (
          <View className="p-5">
            <Text className="text-ink">Chưa tải được danh sách khách.</Text>
            <Pressable
              accessibilityRole="button"
              className="min-h-11 justify-center"
              onPress={() => void query.refetch().catch(() => {})}
            >
              <Text className="text-primary font-semibold">Thử lại</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={items ?? []}
            renderItem={renderItem}
            keyExtractor={(i) => i.bookingId}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 16 }}
            ListHeaderComponent={
              <Text className="text-muted mb-4">
                Đánh giá riêng từng người đặt chỗ. Khách chưa chọn sao sẽ được bỏ qua.
              </Text>
            }
            ListEmptyComponent={
              <Text className="text-muted">Chưa có hành trình đủ điều kiện đánh giá.</Text>
            }
          />
        )}
        <View className="bg-surface px-5 py-3 border-t border-border">
          {error && (
            <Text accessibilityRole="alert" className="text-danger mb-2">
              {error}
            </Text>
          )}
          {missingReason.length > 0 && (
            <Text className="text-danger mb-2">
              Cần nhập lý do đánh giá thấp cho:{' '}
              {missingReason.map((i) => i.revieweeName).join(', ')}
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            disabled={!entries.length || missingReason.length > 0 || busy}
            onPress={() => void submit()}
            className="min-h-11 bg-primary rounded-xl items-center justify-center p-3 disabled:opacity-40"
          >
            {busy ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold">Gửi {entries.length || ''} đánh giá</Text>
            )}
          </Pressable>
          {!items?.some((i) => i.canReview) && (
            <Pressable
              accessibilityRole="button"
              className="min-h-11 items-center justify-center"
              onPress={() => router.replace('/(tabs)')}
            >
              <Text className="text-primary font-semibold">Về trang chủ</Text>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export default function TripReviewsScreen() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const { user } = useAuth();
  if (!user || !tripId || !/^[-0-9a-f]{36}$/i.test(tripId))
    return <Text>Thông tin chuyến không hợp lệ.</Text>;
  return <Content key={`${user.id}:${tripId}`} tripId={tripId} />;
}
