import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import type { VerificationStatus } from '@/graphql/queries/driver.queries';
import { KycStatusBadge } from './kyc-status-badge';
import { RejectionNotice } from './rejection-notice';
import { colors } from '@/theme/colors';

interface Props {
  Icon: LucideIcon;
  title: string;
  status?: VerificationStatus;
  /** Short facts shown under the title, e.g. masked document number. */
  details?: string[];
  rejectReason?: string | null;
  actionLabel?: string;
  onAction?: () => void;
}

/** One reviewable item on the driver status screen (CCCD, GPLX, a vehicle…). */
export function KycItemCard({
  Icon,
  title,
  status,
  details = [],
  rejectReason,
  actionLabel,
  onAction,
}: Props) {
  return (
    <View className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm mb-3">
      <View className="flex-row items-center">
        <View className="w-10 h-10 rounded-xl bg-brand-50 items-center justify-center mr-3">
          <Icon size={20} color={colors.primary} />
        </View>
        <View className="flex-1 mr-2">
          <Text className="text-sm font-bold text-ink">{title}</Text>
          {details.map((line) => (
            <Text key={line} className="text-xs text-muted mt-0.5" numberOfLines={2}>
              {line}
            </Text>
          ))}
        </View>
        {status && <KycStatusBadge status={status} />}
      </View>

      {status === 'REJECTED' && (
        <View className="mt-3">
          <RejectionNotice reason={rejectReason} />
        </View>
      )}

      {actionLabel && onAction && (
        <TouchableOpacity
          onPress={onAction}
          className={`mt-3 py-2.5 rounded-xl items-center ${
            status === 'REJECTED'
              ? 'bg-red-600 active:bg-red-700'
              : 'bg-brand-700 active:bg-brand-900'
          }`}
          accessibilityRole="button"
        >
          <Text className="text-white text-xs font-bold">{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
