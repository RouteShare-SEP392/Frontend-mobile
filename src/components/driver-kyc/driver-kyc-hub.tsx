import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Switch,
  Alert,
} from 'react-native';
import { useMutation } from '@apollo/client/react';
import { Plus } from 'lucide-react-native';
import {
  CircleCheck,
  Clock,
  FileText,
  IdCard,
  UserRound,
  CircleX,
} from '@/components/ui/solid-icons';
import { Icon as UiIcon } from '@/components/ui/icon';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import type { DriverProfileData, VerificationStatus } from '@/graphql/queries/driver.queries';
import { TOGGLE_VEHICLE_ACTIVE } from '@/graphql/mutations/driver.mutations';
import type { DriverKycSummary, OnboardingStep } from '@/lib/driver-kyc';
import { KycStatusBadge } from './kyc-status-badge';
import { RejectionNotice } from './rejection-notice';
import { colors } from '@/theme/colors';

function maskNumber(value?: string | null): string {
  if (!value) return '';
  return value.length > 4 ? `•••• ${value.slice(-4)}` : value;
}

function StatusBanner({ status }: { status: VerificationStatus }) {
  if (status === 'APPROVED') {
    return (
      <View className="bg-primary-soft border border-primary-border rounded-2xl px-4 py-3 mb-4 flex-row items-center">
        <UiIcon icon={CircleCheck} size="md" tone="primary" />
        <Text className="text-sm font-bold text-primary ml-2">Đã kích hoạt tài xế</Text>
      </View>
    );
  }
  if (status === 'REJECTED') {
    return (
      <View className="bg-danger-soft border border-danger rounded-2xl px-4 py-3 mb-4 flex-row items-center">
        <UiIcon icon={CircleX} size="md" tone="danger" />
        <Text className="text-sm font-bold text-danger ml-2">Hồ sơ cần bổ sung lại</Text>
      </View>
    );
  }
  return (
    <View className="bg-warning-soft border border-warning rounded-2xl px-4 py-3 mb-4 flex-row items-center">
      <UiIcon icon={Clock} size="md" tone="warning" />
      <Text className="text-sm font-bold text-warning-text ml-2">
        {status === 'PENDING' ? 'Hồ sơ đang được duyệt' : 'Chưa hoàn tất hồ sơ'}
      </Text>
    </View>
  );
}

interface Props {
  profile: DriverProfileData | null;
  summary: DriverKycSummary;
  refreshing: boolean;
  onRefresh: () => void;
  onOpenStep: (
    step: OnboardingStep,
    options?: { vehicleId?: string; licenseId?: string; mode?: 'add' },
  ) => void;
}

export function DriverKycHub({ profile, summary, refreshing, onRefresh, onOpenStep }: Props) {
  const [toggleVehicleActive] = useMutation(TOGGLE_VEHICLE_ACTIVE);

  const handleToggleVehicle = async (vehicleId: string) => {
    try {
      await toggleVehicleActive({ variables: { vehicleId } });
      onRefresh();
    } catch {
      Alert.alert(
        'Lỗi trạng thái xe',
        'Không thể thay đổi trạng thái kích hoạt xe. Vui lòng thử lại.',
      );
    }
  };

  return (
    <ScrollView
      className="flex-1 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
      }
    >
      <StatusBanner status={summary.profileStatus} />

      {/* ── Section 1: Driver Documents ── */}
      <Text className="text-xs font-semibold uppercase text-muted tracking-wider mb-2 px-1">
        Giấy tờ tài xế
      </Text>
      <View className="bg-surface rounded-2xl border border-border overflow-hidden mb-2.5">
        {/* Experience & Bio */}
        <View className="flex-row items-center px-4 py-3.5 border-b border-border">
          <UiIcon icon={UserRound} size="md" tone="primary" />
          <View className="flex-1 ml-3 mr-2">
            <Text className="text-sm font-semibold text-ink">
              Kinh nghiệm: {profile?.experienceYears ?? 0} năm
            </Text>
            {profile?.bio ? (
              <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
                {profile.bio}
              </Text>
            ) : null}
          </View>
          <TouchableOpacity
            onPress={() => onOpenStep('profile')}
            accessibilityRole="button"
            className="min-h-9 justify-center px-2"
          >
            <Text className="text-xs font-bold text-primary">Sửa</Text>
          </TouchableOpacity>
        </View>

        {/* CCCD */}
        <View className="px-4 py-3.5 border-b border-border">
          <View className="flex-row items-center">
            <UiIcon icon={IdCard} size="md" tone="primary" />
            <View className="flex-1 ml-3 mr-2">
              <Text className="text-sm font-semibold text-ink">Căn cước công dân</Text>
              {summary.identity?.documentNumber ? (
                <Text className="text-xs text-muted mt-0.5">
                  {maskNumber(summary.identity.documentNumber)}
                </Text>
              ) : null}
            </View>
            {summary.identityStatus === 'NOT_SUBMITTED' || summary.identityStatus === 'REJECTED' ? (
              <TouchableOpacity
                onPress={() => onOpenStep('identity')}
                accessibilityRole="button"
                className={`px-3 py-1.5 rounded-lg ${
                  summary.identityStatus === 'REJECTED' ? 'bg-danger' : 'bg-primary'
                }`}
              >
                <Text className="text-xs font-bold text-white">
                  {summary.identityStatus === 'REJECTED' ? 'Nộp lại' : 'Nộp ngay'}
                </Text>
              </TouchableOpacity>
            ) : (
              <KycStatusBadge status={summary.identityStatus} />
            )}
          </View>
          {summary.identityStatus === 'REJECTED' && (
            <View className="mt-2">
              <RejectionNotice reason={summary.identity?.rejectReason} />
            </View>
          )}
        </View>

        {/* GPLX */}
        {summary.licenses.length > 0 ? (
          summary.licenses.map((lic, index) => {
            const isLast = index === summary.licenses.length - 1;
            const needsAction = lic.status === 'NOT_SUBMITTED' || lic.status === 'REJECTED';
            return (
              <View
                key={lic.id}
                className={`px-4 py-3.5 ${isLast ? '' : 'border-b border-border'}`}
              >
                <View className="flex-row items-center">
                  <UiIcon icon={FileText} size="md" tone="primary" />
                  <View className="flex-1 ml-3 mr-2">
                    <Text className="text-sm font-semibold text-ink">
                      {lic.licenseClass ? `GPLX · Hạng ${lic.licenseClass}` : 'Giấy phép lái xe'}
                    </Text>
                    {lic.documentNumber ? (
                      <Text className="text-xs text-muted mt-0.5">
                        {maskNumber(lic.documentNumber)}
                      </Text>
                    ) : null}
                  </View>
                  {needsAction ? (
                    <TouchableOpacity
                      onPress={() => onOpenStep('license', { licenseId: lic.id })}
                      accessibilityRole="button"
                      className={`px-3 py-1.5 rounded-lg ${
                        lic.status === 'REJECTED' ? 'bg-danger' : 'bg-primary'
                      }`}
                    >
                      <Text className="text-xs font-bold text-white">
                        {lic.status === 'REJECTED' ? 'Nộp lại' : 'Nộp ngay'}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <KycStatusBadge status={lic.status} />
                  )}
                </View>
                {lic.status === 'REJECTED' && (
                  <View className="mt-2">
                    <RejectionNotice reason={lic.rejectReason} />
                  </View>
                )}
              </View>
            );
          })
        ) : (
          <View className="px-4 py-3.5 flex-row items-center">
            <UiIcon icon={FileText} size="md" tone="primary" />
            <Text className="text-sm font-semibold text-ink flex-1 ml-3 mr-2">
              Giấy phép lái xe
            </Text>
            <TouchableOpacity
              onPress={() => onOpenStep('license')}
              accessibilityRole="button"
              className="px-3 py-1.5 rounded-lg bg-primary"
            >
              <Text className="text-xs font-bold text-white">Nộp ngay</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {summary.licenses.length > 0 && (
        <TouchableOpacity
          onPress={() => onOpenStep('license', { mode: 'add' })}
          accessibilityRole="button"
          className="py-2.5 px-4 rounded-xl border border-dashed border-primary-border bg-surface items-center justify-center flex-row mb-5"
        >
          <UiIcon icon={Plus} size="sm" tone="primary" />
          <Text className="text-xs font-bold text-primary ml-1">Thêm giấy phép lái xe khác</Text>
        </TouchableOpacity>
      )}

      {/* ── Section 2: Vehicles ── */}
      <Text className="text-xs font-semibold uppercase text-muted tracking-wider mb-2 px-1">
        Phương tiện
      </Text>
      {summary.vehicles.map((vehicle) => {
        const tileName = vehicle.vehicleType === 'MOTORBIKE' ? 'bike' : 'car';
        const needsCavet =
          vehicle.verificationStatus === 'NOT_SUBMITTED' ||
          vehicle.verificationStatus === 'REJECTED';
        return (
          <View key={vehicle.id} className="bg-surface rounded-2xl p-4 border border-border mb-2.5">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1 mr-2">
                <UberTileIcon name={tileName} size={32} />
                <Text className="text-sm font-bold text-ink ml-2.5 flex-1" numberOfLines={1}>
                  {vehicle.make} {vehicle.model} · {vehicle.plateNumber}
                </Text>
              </View>
              <Switch
                value={vehicle.isActive}
                onValueChange={() => void handleToggleVehicle(vehicle.id)}
                trackColor={{ false: colors.border, true: colors.primaryBorder }}
                thumbColor={vehicle.isActive ? colors.primary : colors.textSubtle}
              />
            </View>

            <View className="flex-row items-center justify-between mt-2">
              <Text className="text-xs text-muted">
                {vehicle.seatCapacity} chỗ · Màu {vehicle.color}
              </Text>
              {needsCavet ? (
                <TouchableOpacity
                  onPress={() => onOpenStep('vehicle', { vehicleId: vehicle.id })}
                  accessibilityRole="button"
                  className={`px-3 py-1 rounded-lg ${
                    vehicle.verificationStatus === 'REJECTED' ? 'bg-danger' : 'bg-primary'
                  }`}
                >
                  <Text className="text-xs font-bold text-white">
                    {vehicle.verificationStatus === 'REJECTED' ? 'Nộp lại cà-vẹt' : 'Nộp cà-vẹt'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <KycStatusBadge status={vehicle.verificationStatus} />
              )}
            </View>

            {vehicle.verificationStatus === 'REJECTED' && (
              <View className="mt-2">
                <RejectionNotice reason={vehicle.rejectReason} />
              </View>
            )}
          </View>
        );
      })}

      <TouchableOpacity
        onPress={() => onOpenStep('vehicle', { mode: 'add' })}
        accessibilityRole="button"
        className="border border-dashed border-primary-border bg-surface rounded-2xl py-3.5 items-center flex-row justify-center"
      >
        <UiIcon icon={Plus} size="sm" tone="primary" />
        <Text className="text-sm font-bold text-primary ml-1.5">Thêm phương tiện mới</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
