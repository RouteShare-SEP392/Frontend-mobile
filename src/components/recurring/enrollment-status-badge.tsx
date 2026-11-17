import React from 'react';
import { Badge, type BadgeTone } from '@/components/ui/primitives';
import { enrollmentStatusLabel } from '@/lib/recurring-enrollment-labels';
import type { RecurringEnrollment } from '@/types/recurring-enrollment';

export function EnrollmentStatusBadge({ enrollment: e }: { enrollment: RecurringEnrollment }) {
  const label =
    e.status === 'STOPPED' && e.stoppedByDriver
      ? 'Tài xế đã dừng'
      : e.status === 'APPROVED' && e.waitingForTrips
        ? 'Đã duyệt · Chờ chuyến mới'
        : enrollmentStatusLabel[e.status];
  const tone: BadgeTone =
    e.status === 'PENDING_APPROVAL' ||
    e.status === 'NEEDS_CONSENT' ||
    (e.status === 'APPROVED' && e.waitingForTrips)
      ? 'warning'
      : e.status === 'APPROVED'
        ? 'success'
        : 'neutral';
  return <Badge label={label} tone={tone} />;
}
