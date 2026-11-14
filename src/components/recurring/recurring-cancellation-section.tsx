import React from 'react';
import { View } from 'react-native';
import { RecurringActionFeedback } from '@/components/recurring/recurring-action-feedback';
import { RecurringCancellationReview } from '@/components/recurring/recurring-cancellation-review';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/states';
import { useRecurringCancellation } from '@/hooks/use-recurring-cancellation';

interface RecurringCancellationSectionProps {
  enrollmentId: string;
  disabled: boolean;
  refresh: () => Promise<void>;
}

export function RecurringCancellationSection({
  enrollmentId,
  disabled,
  refresh,
}: RecurringCancellationSectionProps) {
  const {
    preview,
    result,
    loading,
    error,
    action,
    loadPreview,
    submitCancellation,
    retryCancellation,
  } = useRecurringCancellation(enrollmentId, refresh);

  return (
    <View className="gap-2">
      {!preview ? (
        <Button
          variant="outline"
          loading={loading}
          disabled={disabled || loading}
          onPress={loadPreview}
        >
          {loading ? 'Đang tải đặt chỗ…' : 'Xem các đặt chỗ có thể hủy'}
        </Button>
      ) : null}
      {error ? (
        <ErrorState
          variant="inline"
          message="Không tải được danh sách hủy. Hãy thử lại."
          onRetry={loadPreview}
        />
      ) : null}
      {preview ? (
        <RecurringCancellationReview
          preview={preview}
          result={result}
          busy={disabled || action.busy || action.uncertain}
          onSubmit={submitCancellation}
        />
      ) : null}
      <RecurringActionFeedback {...action} onRetry={retryCancellation} />
    </View>
  );
}
