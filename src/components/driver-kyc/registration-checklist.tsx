import React from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import {
  checklistNeedsAction,
  registrationChecklist,
  type ChecklistItem,
  type ChecklistKey,
  type DriverKycSummary,
} from '@/lib/driver-kyc';
import type { DocumentAttention } from '@/lib/driver-document';
import { colors } from '@/theme/colors';
import { DocumentRow } from './document-row';
import { StepFooter } from './step-footer';

const SUBTITLE: Record<ChecklistKey, string> = {
  profile: 'Kinh nghiệm lái xe, giới thiệu ngắn',
  identity: 'Ảnh 2 mặt và số CCCD',
  license: 'Ảnh 2 mặt, số và hạng bằng',
  vehicle: 'Thông tin xe và cà-vẹt',
};

const ATTENTION: Partial<Record<ChecklistItem['status'], DocumentAttention>> = {
  NOT_SUBMITTED: 'NOT_SUBMITTED',
  PENDING: 'PENDING',
  REJECTED: 'REJECTED',
};

/** Filled green check once a part is submitted; an empty ring while it still needs input. */
function StatusMark({ done }: { done: boolean }) {
  return done ? (
    <View className="h-7 w-7 items-center justify-center rounded-full bg-primary">
      <Icon icon={Check} size="sm" tone="on-primary" />
    </View>
  ) : (
    <View className="h-7 w-7 rounded-full border-2 border-border-strong bg-surface" />
  );
}

/** ⑤ Shown once everything is in: what happens next while the documents are reviewed. */
function ReviewTimeline() {
  const steps = [
    { title: 'Đã gửi hồ sơ', state: 'done' },
    { title: 'Đang duyệt giấy tờ', state: 'current' },
    { title: 'Kết quả', state: 'todo' },
  ] as const;
  return (
    <View className="mb-5 rounded-2xl border border-warning-soft bg-warning-soft px-4 py-4">
      <Text className="text-base font-bold text-ink">Hồ sơ đang được duyệt</Text>
      <Text className="mt-1 text-xs text-ink">
        Bạn không cần làm gì thêm. Chúng tôi sẽ báo kết quả qua thông báo.
      </Text>
      <View className="mt-3">
        {steps.map((step, i) => (
          <View key={step.title} className="flex-row items-center">
            <View className="items-center" style={{ width: 20 }}>
              {i > 0 && (
                <View style={{ width: 2, height: 10, backgroundColor: colors.borderStrong }} />
              )}
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor:
                    step.state === 'done'
                      ? colors.primary
                      : step.state === 'current'
                        ? colors.warning
                        : colors.surface,
                  borderWidth: step.state === 'todo' ? 2 : 0,
                  borderColor: colors.borderStrong,
                }}
              />
            </View>
            <Text
              className={`ml-2 text-sm ${
                step.state === 'todo' ? 'text-muted' : 'font-semibold text-ink'
              } ${i > 0 ? 'mt-2.5' : ''}`}
            >
              {step.title}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * ② Registration as one checklist (first registration and later visits alike): progress,
 * one row per part with its status, and a button that always leads to the next thing to do.
 */
export function RegistrationChecklist({
  summary,
  refreshing,
  onRefresh,
  onOpen,
}: {
  summary: DriverKycSummary;
  refreshing: boolean;
  onRefresh: () => void;
  onOpen: (key: ChecklistKey) => void;
}) {
  const list = registrationChecklist(summary);
  const progress = list.submitted / list.total;
  const nextLabel = list.next
    ? `${list.next.status === 'REJECTED' ? 'Nộp lại' : 'Tiếp tục'}: ${list.next.title}`
    : null;

  return (
    <>
      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >
        {list.underReview && <ReviewTimeline />}

        <View className="mb-4 px-1">
          <Text className="text-sm font-semibold text-ink">
            Hoàn thành {list.submitted}/{list.total}
          </Text>
          <View
            className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted"
            accessible
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: list.total, now: list.submitted }}
          >
            <View className="h-2 rounded-full bg-primary" style={{ width: `${progress * 100}%` }} />
          </View>
        </View>

        <View className="overflow-hidden rounded-2xl border border-border bg-surface">
          {list.items.map((item, i) => (
            <DocumentRow
              key={item.key}
              leading={<StatusMark done={!checklistNeedsAction(item.status)} />}
              title={item.title}
              subtitle={SUBTITLE[item.key]}
              attention={ATTENTION[item.status] ?? null}
              onPress={() => onOpen(item.key)}
              last={i === list.items.length - 1}
            />
          ))}
        </View>
      </ScrollView>
      {list.next && nextLabel ? (
        <StepFooter primaryLabel={nextLabel} onPrimary={() => onOpen(list.next!.key)} />
      ) : null}
    </>
  );
}
