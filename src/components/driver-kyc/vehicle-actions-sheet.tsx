import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { KeyValue } from '@/components/ui/primitives';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { VEHICLE_TYPES } from '@/constants/driver-kyc';
import type { VehicleItem } from '@/graphql/queries/driver.queries';
import { vehicleTile } from '@/lib/driver-kyc';
import { KycStatusBadge } from './kyc-status-badge';
import { RejectionNotice } from './rejection-notice';
import { VehicleUsage } from './vehicle-card';

interface Props {
  vehicle: VehicleItem | null;
  toggling: boolean;
  onClose: () => void;
  onUpdatePaper: (vehicle: VehicleItem) => void;
  onToggleUsage: (vehicle: VehicleItem) => void;
}

/**
 * Vehicle details + actions. Usage on/off is offered only for approved vehicles; the
 * label reflects the server state and switches only after the API confirms.
 */
export function VehicleActionsSheet({
  vehicle,
  toggling,
  onClose,
  onUpdatePaper,
  onToggleUsage,
}: Props) {
  const insets = useSafeAreaInsets();
  if (!vehicle) return null;

  const approved = vehicle.verificationStatus === 'APPROVED';
  const typeLabel = VEHICLE_TYPES.find((t) => t.id === vehicle.vehicleType)?.label;
  const needsPaper =
    vehicle.verificationStatus === 'NOT_SUBMITTED' || vehicle.verificationStatus === 'REJECTED';

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        className="flex-1"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
        onPress={onClose}
        accessibilityLabel="Đóng"
      />
      <View
        className="bg-surface rounded-t-3xl px-5 pt-3 max-h-[85%]"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <View className="self-center w-10 h-1 rounded-full bg-border-strong mb-4" />
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center mb-4">
            <View className="w-14 h-14 rounded-2xl bg-canvas items-center justify-center">
              <UberTileIcon name={vehicleTile(vehicle.vehicleType)} size={52} />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-lg font-bold text-ink" numberOfLines={1}>
                {vehicle.make} {vehicle.model}
              </Text>
              <Text className="text-sm font-semibold text-ink mt-0.5">{vehicle.plateNumber}</Text>
            </View>
          </View>

          <View className="flex-row flex-wrap items-center gap-3 mb-3">
            <KycStatusBadge status={vehicle.verificationStatus} />
            {approved ? <VehicleUsage active={vehicle.isActive} /> : null}
          </View>

          <View className="border-t border-border pt-2 mb-3">
            {typeLabel ? <KeyValue label="Loại xe" value={typeLabel} /> : null}
            <KeyValue label="Số chỗ" value={`${vehicle.seatCapacity} chỗ`} />
            <KeyValue label="Màu xe" value={vehicle.color} />
            {vehicle.year ? <KeyValue label="Năm sản xuất" value={String(vehicle.year)} /> : null}
          </View>

          {vehicle.verificationStatus === 'REJECTED' ? (
            <View className="mb-3">
              <RejectionNotice reason={vehicle.rejectReason} />
            </View>
          ) : null}

          {!approved ? (
            <Text className="text-sm text-muted mb-4 leading-5">
              Xe cần được duyệt cà-vẹt trước khi dùng để đăng chuyến.
            </Text>
          ) : vehicle.isActive ? (
            <Text className="text-sm text-muted mb-4 leading-5">
              Xe ngừng sử dụng sẽ không hiện khi bạn đăng chuyến. Thông tin xe vẫn được giữ lại.
            </Text>
          ) : null}

          <View className="gap-3">
            {approved ? (
              <Button
                size="lg"
                fullWidth
                variant={vehicle.isActive ? 'outline' : 'primary'}
                loading={toggling}
                onPress={() => onToggleUsage(vehicle)}
              >
                {vehicle.isActive ? 'Ngừng sử dụng xe này' : 'Sử dụng lại xe này'}
              </Button>
            ) : null}
            <Button
              size="lg"
              fullWidth
              variant={needsPaper ? 'primary' : 'secondary'}
              disabled={toggling}
              onPress={() => onUpdatePaper(vehicle)}
            >
              {needsPaper
                ? vehicle.verificationStatus === 'REJECTED'
                  ? 'Nộp lại cà-vẹt'
                  : 'Nộp cà-vẹt'
                : 'Cập nhật cà-vẹt'}
            </Button>
            <Button size="lg" fullWidth variant="ghost" onPress={onClose}>
              Đóng
            </Button>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
