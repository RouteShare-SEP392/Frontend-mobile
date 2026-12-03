import { vietnamDayKey, formatVietnamDisplayDate } from '@/lib/trip-calendar';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, ChevronRight } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { LoadingState } from '@/components/ui/states';
import { useRouter } from 'expo-router';
import { useRecurringTrips } from '@/hooks/use-recurring-trips';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import type { RecurringTemplate } from '@/graphql/recurring/recurring-trips';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { colors, semanticColors } from '@/theme/colors';
import { PublishStepHeader } from './publish-step-header';
import { PublishScheduleStep } from './publish-schedule-step';
import { PublishSubmitFooter } from './publish-submit-footer';

/** Preserve the editing shell while the draft is prepared; only current-version dates can publish. */
export function PublishRecurringConfirmation({
  wizard: w,
  template,
}: {
  wizard: ReturnType<typeof usePublishTrip>;
  template: RecurringTemplate | null;
}) {
  const [today] = useState(() => vietnamDayKey());
  const batch = useRecurringTrips(template?.id ?? '', template?.version);
  const router = useRouter();
  const posted = batch.result?.state === 'PUBLISHED';
  const rows = posted ? batch.result?.outcomes : batch.preview?.dates;
  const locked =
    w.isSubmitting || w.templateSaveUncertain || batch.publishing || batch.uncertain || posted;
  const action = !template
    ? {
        label: w.submissionError ? 'Thử lại kiểm tra lịch' : 'Đang kiểm tra lịch…',
        onPress: w.handleSubmitTrip,
        disabled: !w.submissionError,
        loading: w.isSubmitting,
        requiresValidDraft: !w.templateSaveUncertain,
      }
    : posted
      ? { label: 'Về trang chủ', homeIcon: true, onPress: w.resetWizard, requiresValidDraft: false }
      : {
          label: batch.uncertain ? 'Thử lại xác nhận đăng' : `Đăng ${batch.dates.length} chuyến`,
          onPress: batch.confirm,
          disabled:
            !batch.uncertain && (!batch.preview || Boolean(batch.loadError) || !batch.dates.length),
          loading: batch.loading,
          requiresValidDraft: !batch.uncertain,
        };
  const review = (
    <View cssInterop={false} style={styles.review}>
      {(batch.loading || (!template && !w.submissionError)) && (
        <LoadingState
          message={batch.publishing ? 'Đang tạo chuyến cho bạn…' : 'Đang kiểm tra lịch định kỳ…'}
        />
      )}
      {!template && w.submissionError && (
        <Text cssInterop={false} style={styles.error}>
          {w.submissionError}
        </Text>
      )}
      {batch.preview && (
        <Text cssInterop={false} style={styles.hint}>
          Đợt đăng {formatVietnamDisplayDate(batch.preview.windowStart)} –{' '}
          {formatVietnamDisplayDate(batch.preview.windowEnd)}
        </Text>
      )}
      {posted && (
        <Text cssInterop={false} style={styles.success}>
          Đã đăng {batch.result?.tripIds.length} chuyến thành công
        </Text>
      )}
      {!posted && batch.preview && (
        <Text cssInterop={false} style={styles.hint}>
          Bỏ chọn ngày không muốn đăng trong đợt này.
        </Text>
      )}
      {rows?.map((row) => {
        const eligible = row.state === 'ELIGIBLE' && !posted;
        const checked = eligible && batch.dates.includes(row.localDate);
        const reason =
          row.state === 'PUBLISHED'
            ? 'Đã đăng'
            : row.state === 'EXISTING'
              ? 'Đã đăng trước đó'
              : row.state === 'OMITTED'
                ? 'Không đăng ngày này'
                : row.state === 'ELIGIBLE'
                  ? 'Có thể đăng'
                  : (row.reason ?? 'Không thể đăng');
        return (
          <Pressable
            cssInterop={false}
            key={row.localDate}
            accessibilityRole={eligible ? 'checkbox' : 'button'}
            accessibilityLabel={`${row.localDate === today ? 'Hôm nay. ' : ''}${formatVietnamTimestamp(row.departureTime)}. ${reason}`}
            accessibilityState={{
              checked: eligible ? checked : undefined,
              disabled: batch.loading || batch.uncertain || (!eligible && !row.tripId),
            }}
            disabled={batch.loading || batch.uncertain || (!eligible && !row.tripId)}
            onPress={() =>
              eligible
                ? batch.toggle(row.localDate)
                : row.tripId &&
                  router.push({ pathname: '/published-trip-detail', params: { id: row.tripId } })
            }
            style={styles.dateRow}
          >
            {eligible && (
              <View cssInterop={false} style={[styles.checkbox, checked && styles.checked]}>
                {checked && <Icon icon={Check} size="xs" tone="on-primary" />}
              </View>
            )}
            <View cssInterop={false} style={styles.dateBody}>
              <View cssInterop={false} style={styles.dateHeading}>
                <Text cssInterop={false} style={styles.dateTitle}>
                  {formatVietnamTimestamp(row.departureTime)}
                </Text>
                {row.localDate === today && (
                  <Text cssInterop={false} style={styles.today}>
                    Hôm nay
                  </Text>
                )}
              </View>
              <Text
                cssInterop={false}
                style={[styles.hint, row.state === 'BLOCKED' && styles.warning]}
              >
                {reason}
              </Text>
            </View>
            {!eligible && row.tripId && <Icon icon={ChevronRight} size="sm" tone="muted" />}
          </Pressable>
        );
      })}
      {batch.loadError && (
        <Pressable
          cssInterop={false}
          accessibilityRole="button"
          onPress={() => void batch.refresh().catch(() => {})}
          style={styles.retry}
        >
          <Text cssInterop={false} style={styles.error}>
            Không tải được lịch. Chạm để thử lại.
          </Text>
        </Pressable>
      )}
      {batch.result?.state === 'BLOCKED' && (
        <View cssInterop={false} style={styles.review}>
          <Text cssInterop={false} style={styles.warning}>
            Chưa đăng chuyến nào. Kiểm tra lại các ngày trước khi xác nhận.
          </Text>
          {batch.result.outcomes
            .filter((row) => row.state === 'BLOCKED' || row.state === 'EXISTING')
            .map((row) => (
              <View cssInterop={false} key={row.localDate}>
                <Text cssInterop={false} style={styles.dateTitle}>
                  {formatVietnamTimestamp(row.departureTime)}
                </Text>
                <Text cssInterop={false} style={styles.warning}>
                  {row.reason ?? 'Ngày này không thể đăng.'}
                </Text>
              </View>
            ))}
        </View>
      )}
      {batch.error && (
        <Text cssInterop={false} style={styles.error}>
          {batch.error}
        </Text>
      )}
    </View>
  );
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <PublishStepHeader
          step={5}
          title={posted ? 'Đã đăng lịch định kỳ' : 'Xác nhận lịch định kỳ'}
          onBack={locked ? undefined : () => w.setCurrentStep(4)}
        />
        <PublishScheduleStep
          wizard={{ ...w, isSubmitting: locked }}
          showSubmit={false}
          recurringReview={review}
        />
        <PublishSubmitFooter wizard={w} action={action} />
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 20, gap: 14 },
  review: { gap: 10 },
  hint: { color: colors.textSecondary, fontSize: 12, lineHeight: 17 },
  success: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  dateRow: {
    minHeight: 60,
    paddingVertical: 10,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  checked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBody: { flex: 1, gap: 3 },
  dateHeading: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  today: {
    fontSize: 11,
    fontWeight: '700',
    color: semanticColors['warning-strong'],
    borderWidth: 1,
    borderColor: colors.warning,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  dateTitle: { color: colors.text, fontSize: 13, fontWeight: '600' },
  warning: { color: colors.warning, fontSize: 12 },
  error: { color: colors.danger, fontSize: 12 },
  retry: { minHeight: 44, justifyContent: 'center' },
});
