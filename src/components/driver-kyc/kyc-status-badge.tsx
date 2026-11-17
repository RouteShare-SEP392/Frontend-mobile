import React from 'react';
import { Badge, type BadgeTone } from '@/components/ui/primitives';
import type { VerificationStatus } from '@/graphql/queries/driver.queries';
export const VERIFICATION_STATUS_LABEL: Record<VerificationStatus, string> = {
  NOT_SUBMITTED: 'Chưa nộp',
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Bị từ chối',
};

const STATUS_TONE: Record<VerificationStatus, BadgeTone> = {
  NOT_SUBMITTED: 'neutral',
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',
};

export function KycStatusBadge({ status }: { status: VerificationStatus }) {
  return <Badge label={VERIFICATION_STATUS_LABEL[status]} tone={STATUS_TONE[status]} />;
}
