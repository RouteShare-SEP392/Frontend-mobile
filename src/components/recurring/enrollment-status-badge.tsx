import { Text } from 'react-native';
import { enrollmentStatusLabel } from '@/lib/recurring-enrollment-labels';
import type { RecurringEnrollment } from '@/types/recurring-enrollment';

export function EnrollmentStatusBadge({ enrollment: e }: { enrollment: RecurringEnrollment }) {
  const label =
    e.status === 'STOPPED' && e.stoppedByDriver
      ? 'Tài xế đã dừng'
      : e.status === 'APPROVED' && e.waitingForTrips
        ? 'Đã duyệt · Chờ chuyến mới'
        : enrollmentStatusLabel[e.status];
  const style =
    e.status === 'PENDING_APPROVAL' ||
    e.status === 'NEEDS_CONSENT' ||
    (e.status === 'APPROVED' && e.waitingForTrips)
      ? 'bg-amber-100 text-amber-900'
      : e.status === 'APPROVED'
        ? 'bg-emerald-100 text-emerald-800'
        : 'bg-gray-100 text-muted';

  return (
    <Text className={`self-start rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}>
      {label}
    </Text>
  );
}
