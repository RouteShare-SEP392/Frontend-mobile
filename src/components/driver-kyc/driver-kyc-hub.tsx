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
import {
  Bike,
  Car,
  CheckCircle2,
  Clock,
  FileText,
  IdCard,
  Plus,
  UserRound,
  XCircle,
} from 'lucide-react-native';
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
      <View className="bg-brand-50 border border-brand-200 rounded-2xl px-4 py-3 mb-4 flex-row items-center">
        <CheckCircle2 size={18} color={colors.primary} />
        <Text className="text-sm font-bold text-brand-900 ml-2">Đã kích hoạt tài xế</Text>
      </View>
    );
  }
  if (status === 'REJECTED') {
    return (
      <View className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-4 flex-row items-center">
        <XCircle size={18} color={colors.danger} />
        <Text className="text-sm font-bold text-red-800 ml-2">Hồ sơ cần bổ sung lại</Text>
      </View>
    );
  }
  return (
    <View className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mb-4 flex-row items-center">
      <Clock size={18} color={colors.warning} />
      <Text className="text-sm font-bold text-amber-800 ml-2">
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
      <View className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-2.5">
        {/* Experience & Bio */}
        <View className="flex-row items-center px-4 py-3.5 border-b border-gray-100">
          <UserRound size={18} color={colors.primary} />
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
            <Text className="text-xs font-bold text-brand-700">Sửa</Text>
          </TouchableOpacity>
        </View>

        {/* CCCD */}
        <View className="px-4 py-3.5 border-b border-gray-100">
          <View className="flex-row items-center">
            <IdCard size={18} color={colors.primary} />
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
                  summary.identityStatus === 'REJECTED' ? 'bg-red-600' : 'bg-brand-700'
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
                className={`px-4 py-3.5 ${isLast ? '' : 'border-b border-gray-100'}`}
              >
                <View className="flex-row items-center">
                  <FileText size={18} color={colors.primary} />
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
                        lic.status === 'REJECTED' ? 'bg-red-600' : 'bg-brand-700'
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
            <FileText size={18} color={colors.primary} />
            <Text className="text-sm font-semibold text-ink flex-1 ml-3 mr-2">
              Giấy phép lái xe
            </Text>
            <TouchableOpacity
              onPress={() => onOpenStep('license')}
              accessibilityRole="button"
              className="px-3 py-1.5 rounded-lg bg-brand-700"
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
          className="py-2.5 px-4 rounded-xl border border-dashed border-brand-200 bg-white items-center justify-center flex-row mb-5"
        >
          <Plus size={15} color={colors.primary} />
          <Text className="text-xs font-bold text-brand-700 ml-1">Thêm giấy phép lái xe khác</Text>
        </TouchableOpacity>
      )}

      {/* ── Section 2: Vehicles ── */}
      <Text className="text-xs font-semibold uppercase text-muted tracking-wider mb-2 px-1">
        Phương tiện
      </Text>
      {summary.vehicles.map((vehicle) => {
        const Icon = vehicle.vehicleType === 'MOTORBIKE' ? Bike : Car;
        const needsCavet =
          vehicle.verificationStatus === 'NOT_SUBMITTED' ||
          vehicle.verificationStatus === 'REJECTED';
        return (
          <View key={vehicle.id} className="bg-white rounded-2xl p-4 border border-gray-100 mb-2.5">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1 mr-2">
                <Icon size={18} color={colors.primary} />
                <Text className="text-sm font-bold text-ink ml-2.5 flex-1" numberOfLines={1}>
                  {vehicle.make} {vehicle.model} · {vehicle.plateNumber}
                </Text>
              </View>
              <Switch
                value={vehicle.isActive}
                onValueChange={() => void handleToggleVehicle(vehicle.id)}
                trackColor={{ false: '#e5e7eb', true: '#C7D6D0' }}
                thumbColor={vehicle.isActive ? '#1F5C45' : '#9ca3af'}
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
                    vehicle.verificationStatus === 'REJECTED' ? 'bg-red-600' : 'bg-brand-700'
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
        className="border border-dashed border-brand-200 bg-white rounded-2xl py-3.5 items-center flex-row justify-center"
      >
        <Plus size={16} color={colors.primary} />
        <Text className="text-sm font-bold text-brand-700 ml-1.5">Thêm phương tiện mới</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
