import React from 'react';
import { Text, View } from 'react-native';
import { CircleCheck, CircleX, Clock } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { Badge, type BadgeTone } from '@/components/ui/primitives';
import type { VerificationStatus } from '@/graphql/queries/driver.queries';
import { formatFullDate } from '@/lib/driver-document';

type StageState = 'done' | 'current' | 'error' | 'todo';

/** Copy and stage states per backend `verificationStatus` (plus an active `suspendedUntil`). */
const STATUS: Record<
  VerificationStatus,
  {
    title: string;
    badge: string;
    tone: BadgeTone;
    description: string;
    stages: [StageState, StageState, StageState];
  }
> = {
  NOT_SUBMITTED: {
    title: 'Chưa hoàn tất hồ sơ',
    badge: 'Chờ nộp giấy tờ',
    tone: 'neutral',
    description: 'Hoàn tất các mục bên dưới để gửi duyệt.',
    stages: ['current', 'todo', 'todo'],
  },
  PENDING: {
    title: 'Hồ sơ đang được duyệt',
    badge: 'Đang duyệt',
    tone: 'warning',
    description: 'Giấy tờ của bạn đang được kiểm tra.',
    stages: ['done', 'current', 'todo'],
  },
  REJECTED: {
    title: 'Hồ sơ cần bổ sung lại',
    badge: 'Bị từ chối',
    tone: 'danger',
    description: 'Xem lý do ở mục bị từ chối và nộp lại.',
    stages: ['done', 'error', 'todo'],
  },
  APPROVED: {
    title: 'Tài khoản tài xế',
    badge: 'Đang hoạt động',
    tone: 'success',
    description: 'Hồ sơ đã xác minh. Bạn có thể đăng chuyến và nhận đặt chỗ.',
    stages: ['done', 'done', 'done'],
  },
};

const STAGE_LABELS = ['Nộp giấy tờ', 'Duyệt hồ sơ', 'Kích hoạt tài khoản'] as const;

function StageIcon({ state }: { state: StageState }) {
  if (state === 'done') return <Icon icon={CircleCheck} size="lg" tone="primary" />;
  if (state === 'error') return <Icon icon={CircleX} size="lg" tone="danger" />;
  if (state === 'current') return <Icon icon={Clock} size="lg" tone="warning" />;
  return (
    <View className="w-6 h-6 items-center justify-center">
      <View className="w-4 h-4 rounded-full border-2 border-border-strong" />
    </View>
  );
}

interface Props {
  status: VerificationStatus;
  rejectionReason?: string | null;
  suspendedUntil?: string | null;
  now: number;
}

/** Account status: title + badge, one line of context, and a compact 3-stage progress row. */
export function AccountStatusCard({ status, rejectionReason, suspendedUntil, now }: Props) {
  const base = STATUS[status];
  const suspendedTime = suspendedUntil ? Date.parse(suspendedUntil) : NaN;
  const suspended = Number.isFinite(suspendedTime) && suspendedTime > now;

  const active = status === 'APPROVED' && !suspended;
  const title = suspended ? 'Tạm ngưng đăng chuyến' : base.title;
  const badge = suspended ? 'Tạm ngưng' : base.badge;
  const tone: BadgeTone = suspended ? 'danger' : base.tone;
  const description = suspended
    ? `Bạn tạm thời không thể đăng chuyến đến ${formatFullDate(suspendedUntil)}.`
    : status === 'REJECTED' && rejectionReason
      ? rejectionReason
      : base.description;

  return (
    <View
      className="bg-surface rounded-[20px] border border-border p-4 mb-2"
      accessibilityLabel={`${title}. ${badge}`}
    >
      <View className="flex-row items-start">
        <Text className="flex-1 mr-3 text-lg font-bold text-ink leading-6">{title}</Text>
        <Badge label={badge} tone={tone} />
      </View>
      <Text className="text-sm text-muted mt-1.5 leading-5">{description}</Text>

      {/* Progress only helps while the profile is not done; an active account needs none. */}
      {!active && (
        <View className="flex-row mt-4">
          {STAGE_LABELS.map((label, i) => {
            const state = base.stages[i];
            return (
              <View key={label} className="flex-1 items-center">
                <View className="w-full flex-row items-center">
                  <View
                    className={`flex-1 h-0.5 ${i === 0 ? 'opacity-0' : ''} ${
                      base.stages[i - 1] === 'done' && state !== 'todo' ? 'bg-primary' : 'bg-border'
                    }`}
                  />
                  <StageIcon state={state} />
                  <View
                    className={`flex-1 h-0.5 ${i === STAGE_LABELS.length - 1 ? 'opacity-0' : ''} ${
                      state === 'done' && base.stages[i + 1] !== 'todo' ? 'bg-primary' : 'bg-border'
                    }`}
                  />
                </View>
                <Text
                  className={`text-[13px] mt-1.5 text-center ${
                    state === 'todo' ? 'text-muted' : 'text-ink font-semibold'
                  }`}
                >
                  {label}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}
