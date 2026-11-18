import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, View } from 'react-native';
import { useApolloClient } from '@apollo/client/react';
import { SUBMIT_PASSENGER_REVIEW } from '@/graphql/queries/review.queries';
import { EMPTY_REVIEW, type ReviewOpportunity } from '@/types/review';
import { journeyError } from '@/lib/journey-errors';
import { canSubmitReview } from '@/lib/review-rules';
import { refreshReviewViews } from '@/lib/refresh-review-views';
import { ReviewForm } from './review-form';
import { Button } from '@/components/ui/button';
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
            <Button
              disabled={!canSubmitReview(draft) || busy}
              loading={busy}
              onPress={() => void submit()}
              className="mt-4"
            >
              Gửi đánh giá
            </Button>
            <Button variant="ghost" disabled={busy} onPress={onClose} className="mt-1">
              Để sau
            </Button>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
