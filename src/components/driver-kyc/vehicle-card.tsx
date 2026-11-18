import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import type { VehicleItem } from '@/graphql/queries/driver.queries';
import { vehicleTile } from '@/lib/driver-kyc';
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
        className="flex-row items-center p-4 active:bg-canvas"
      >
        <View className="w-14 h-14 rounded-2xl bg-canvas items-center justify-center">
          <UberTileIcon name={vehicleTile(vehicle.vehicleType)} size={52} />
        </View>
        <View className="flex-1 ml-3 mr-2">
          <Text className="text-[15px] font-bold text-ink" numberOfLines={1}>
            {name}
          </Text>
          <Text className="text-sm font-semibold text-ink mt-0.5" numberOfLines={1}>
            {vehicle.plateNumber}
          </Text>
          <Text className="text-sm text-muted mt-0.5" numberOfLines={1}>
            {vehicle.seatCapacity} chỗ · {vehicle.color}
          </Text>
        </View>
        <Icon icon={ChevronRight} size="sm" tone="subtle" />
      </Pressable>

      {showStatus || stopped || needsPaper ? (
        <View className="flex-row flex-wrap items-center justify-between gap-2 px-4 pb-4 -mt-1">
          {showStatus ? <KycStatusBadge status={status} /> : null}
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
