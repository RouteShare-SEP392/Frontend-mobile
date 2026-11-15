import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useApolloClient } from '@apollo/client/react';
import { SUBMIT_PASSENGER_REVIEW } from '@/graphql/queries/review.queries';
import { EMPTY_REVIEW, type ReviewOpportunity } from '@/types/review';
import { journeyError } from '@/lib/journey-errors';
import { canSubmitReview } from '@/lib/review-rules';
import { refreshReviewViews } from '@/lib/refresh-review-views';
import { ReviewForm } from './review-form';
export function PassengerReviewModal({
  opportunity,
  onClose,
  onShown,
}: {
  opportunity: ReviewOpportunity;
  onClose: () => void;
  onShown?: () => void;
}) {
  const [draft, setDraft] = useState(EMPTY_REVIEW),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
  const lock = useRef(false),
    client = useApolloClient();
  const submit = async () => {
    if (lock.current || !canSubmitReview(draft)) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      await client.mutate({
        mutation: SUBMIT_PASSENGER_REVIEW,
        variables: {
          input: {
            bookingId: opportunity.bookingId,
            ...draft,
            comment: draft.comment.trim() || undefined,
          },
        },
      });
      void refreshReviewViews(client);
      onClose();
    } catch (e) {
      setError(journeyError(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onShow={onShown}
      onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 bg-ink/40 justify-end"
      >
        <View className="bg-surface rounded-t-3xl px-5 pt-5 pb-8" style={{ maxHeight: '90%' }}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text className="text-xl font-bold text-ink">Chuyến đi của bạn thế nào?</Text>
            <Text className="font-semibold text-ink mt-2">
              {opportunity.revieweeName} · {opportunity.seats} chỗ
            </Text>
            <Text className="text-muted mt-1" numberOfLines={2}>
              {opportunity.pickupLabel} → {opportunity.dropoffLabel}
            </Text>
            <ReviewForm role="PASSENGER" value={draft} onChange={setDraft} disabled={busy} />
            {error && (
              <Text accessibilityRole="alert" className="text-danger mt-3">
                {error}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              disabled={!canSubmitReview(draft) || busy}
              onPress={() => void submit()}
              className="min-h-11 bg-primary rounded-xl justify-center items-center p-3 mt-4 disabled:opacity-40"
            >
              {busy ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-on-primary font-bold">Gửi đánh giá</Text>
              )}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={onClose}
              className="min-h-11 items-center justify-center mt-1"
            >
              <Text className="text-muted">Để sau</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
