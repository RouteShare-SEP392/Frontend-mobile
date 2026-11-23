import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { VehicleThumb } from '@/components/common/vehicle-summary';
import type { VehicleItem } from '@/graphql/queries/driver.queries';
import { KycStatusBadge } from './kyc-status-badge';
import { RejectionNotice } from './rejection-notice';

/** "Đang sử dụng" / "Ngừng sử dụng": usage, shown apart from the verification badge. */
export function VehicleUsage({ active }: { active: boolean }) {
  return (
    <View className="flex-row items-center">
      <View className={`w-2 h-2 rounded-full ${active ? 'bg-primary' : 'bg-border-strong'}`} />
      <Text className={`ml-1.5 text-sm font-medium ${active ? 'text-primary' : 'text-muted'}`}>
        {active ? 'Đang sử dụng' : 'Ngừng sử dụng'}
      </Text>
    </View>
  );
}

interface Props {
  vehicle: VehicleItem;
  /** Opens the vehicle's detail/actions sheet. */
  onOpen: () => void;
  /** Submit / resubmit the registration paper (shown when the vehicle needs it). */
  onSubmitPaper: () => void;
}

/**
 * Vehicle card: identity (tile, name, plate, seats · colour), verification badge and,
 * for approved vehicles only, the usage state. Tapping opens the actions sheet.
 */
export function VehicleCard({ vehicle, onOpen, onSubmitPaper }: Props) {
  const status = vehicle.verificationStatus;
  const needsPaper = status === 'NOT_SUBMITTED' || status === 'REJECTED';
  // The normal state (approved and in use) needs no label; only show what needs attention.
  const showStatus = status !== 'APPROVED';
  const stopped = status === 'APPROVED' && !vehicle.isActive;
  const name = `${vehicle.make} ${vehicle.model}`.trim();

  return (
    <View className="bg-surface rounded-[20px] border border-border mb-3 overflow-hidden">
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${vehicle.plateNumber}. Xem chi tiết và thao tác`}
        className="gap-2 p-4 active:bg-surface-muted"
      >
        {showStatus && (
          <View className="max-w-full self-end">
            <KycStatusBadge status={status} />
          </View>
        )}
        <View className="flex-row items-center gap-2">
          <View className="min-w-0 flex-1">
            <Text className="text-[15px] font-bold text-ink">{name}</Text>
            <Text className="text-sm font-semibold text-ink mt-0.5">{vehicle.plateNumber}</Text>
            <Text className="text-sm text-muted mt-0.5">
              {vehicle.seatCapacity} chỗ · {vehicle.color}
            </Text>
          </View>
          <VehicleThumb
            type={vehicle.vehicleType}
            photoUrl={vehicle.photoUrl}
            width={64}
            height={44}
            label={name}
            bare
          />
          <Icon icon={ChevronRight} size="sm" tone="subtle" />
        </View>
      </Pressable>

      {stopped || needsPaper ? (
        <View className="flex-row flex-wrap items-center justify-between gap-2 px-4 pb-4 -mt-1">
          {stopped ? <VehicleUsage active={false} /> : null}
          {needsPaper ? (
            <Pressable
              onPress={onSubmitPaper}
              accessibilityRole="button"
              hitSlop={6}
              className={`min-h-9 px-3.5 rounded-xl items-center justify-center ${
                status === 'REJECTED' ? 'bg-danger' : 'bg-primary'
              } active:opacity-85`}
            >
              <Text className="text-sm font-bold text-on-primary">
                {status === 'REJECTED' ? 'Nộp lại cà-vẹt' : 'Nộp cà-vẹt'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {status === 'REJECTED' ? (
        <View className="px-4 pb-4 -mt-1">
          <RejectionNotice reason={vehicle.rejectReason} />
        </View>
      ) : null}
    </View>
  );
}
