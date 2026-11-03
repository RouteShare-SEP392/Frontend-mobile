import React from 'react';
import { Text } from 'react-native';
import { FareCard, FareLine } from './fare-card';
import { formatVnd } from '@/lib/cost-estimate';
import type { FareChange } from '@/types/fare-breakdown';

const changedAtLabel = (value: string) =>
  new Date(value).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    hour12: false,
  });

export function FareHistoryCard({
  changes,
  passengerName,
}: {
  changes: FareChange[];
  /** Set for the driver view, where changes from several passengers are mixed. */
  passengerName?: (passengerId: string) => string | undefined;
}) {
  return (
    <FareCard title="Lịch sử thay đổi giá">
      {changes.length === 0 && <Text className="text-muted text-sm">Chưa có thay đổi nào.</Text>}
      {changes.map((change) => {
        const name = passengerName?.(change.passengerId);
        return (
          <FareLine
            key={change.id}
            label={name ? `${name} · ${change.reason}` : change.reason}
            detail={changedAtLabel(change.changedAt)}
            value={
              change.previousAmount == null
                ? formatVnd(change.newAmount)
                : `${formatVnd(change.previousAmount)} → ${formatVnd(change.newAmount)}`
            }
          />
        );
      })}
    </FareCard>
  );
}
