import React from 'react';
import { View, Text, Pressable, ScrollView, RefreshControl, Switch } from 'react-native';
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
import type {
  DriverProfileData,
  DriverVerificationItem,
  VerificationStatus,
} from '@/graphql/queries/driver.queries';
import { documentAttention, documentSubtitle, documentTitle } from '@/lib/driver-document';
import { DocumentRow } from './document-row';
import { TOGGLE_VEHICLE_ACTIVE } from '@/graphql/mutations/driver.mutations';
import type { DriverKycSummary, OnboardingStep } from '@/lib/driver-kyc';
import { KycStatusBadge } from './kyc-status-badge';
import { RejectionNotice } from './rejection-notice';
import { colors } from '@/theme/colors';
import { notifyDialog } from '@/lib/dialog';
import { vehicleTile } from '@/lib/driver-kyc';

const STATUS_TITLE: Record<VerificationStatus, string> = {
  APPROVED: 'Tài khoản tài xế đang hoạt động',
  REJECTED: 'Hồ sơ cần bổ sung lại',
  PENDING: 'Hồ sơ đang được duyệt',
  NOT_SUBMITTED: 'Chưa hoàn tất hồ sơ',
};

type StageState = 'done' | 'current' | 'error' | 'todo';

/** Stage states per overall profile status: submit → review → activated. */
const STAGES: Record<VerificationStatus, [StageState, StageState, StageState]> = {
  NOT_SUBMITTED: ['current', 'todo', 'todo'],
  PENDING: ['done', 'current', 'todo'],
  REJECTED: ['done', 'error', 'todo'],
  APPROVED: ['done', 'done', 'done'],
};

const STAGE_LABELS = ['Nộp giấy tờ', 'Duyệt hồ sơ', 'Kích hoạt tài khoản'] as const;

function StageDot({ state }: { state: StageState }) {
  if (state === 'done') return <UiIcon icon={CircleCheck} size="lg" tone="primary" />;
  if (state === 'error') return <UiIcon icon={CircleX} size="lg" tone="danger" />;
  if (state === 'current') return <UiIcon icon={Clock} size="lg" tone="warning" />;
  return (
    <View className="w-6 h-6 items-center justify-center">
      <View className="w-4 h-4 rounded-full bg-border-strong" />
    </View>
  );
}

/** Status heading + submit → review → activation timeline. */
function StatusTimeline({ status }: { status: VerificationStatus }) {
  const stages = STAGES[status];
  const note: Partial<Record<VerificationStatus, string>> = {
    NOT_SUBMITTED: 'Hoàn tất các mục bên dưới để gửi duyệt.',
    REJECTED: 'Xem lý do ở mục bị từ chối và nộp lại.',
  };
  return (
    <View className="mb-6 px-1">
      <Text className="text-xl font-bold text-ink mb-4">{STATUS_TITLE[status]}</Text>
      {STAGE_LABELS.map((label, i) => {
        const state = stages[i];
        const last = i === STAGE_LABELS.length - 1;
        const active = state === 'current' || state === 'error';
        return (
          <View key={label} className="flex-row">
            <View className="items-center mr-3">
              <StageDot state={state} />
              {!last && (
                <View
                  className={`w-0.5 flex-1 my-1 ${state === 'done' ? 'bg-primary' : 'bg-border'}`}
                />
              )}
            </View>
            <View className={`flex-1 ${last ? '' : 'pb-4'}`}>
              <Text
                className={`text-[15px] leading-6 ${
                  state === 'todo' ? 'text-muted' : 'text-ink font-semibold'
                }`}
              >
                {label}
              </Text>
              {active && note[status] ? (
                <Text className="text-sm text-muted mt-0.5">{note[status]}</Text>
              ) : null}
            </View>
          </View>
        );
      })}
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
    options?: { vehicleId?: string; licenseId?: string; mode?: 'add' | 'update' },
  ) => void;
  /** Opens the detail page of a submitted CCCD or GPLX. */
  onOpenDocument: (doc: DriverVerificationItem) => void;
}

export function DriverKycHub({
  profile,
  summary,
  refreshing,
  onRefresh,
  onOpenStep,
  onOpenDocument,
}: Props) {
  // Read once per render of the list; only used to flag documents close to expiry.
  const [now] = React.useState(() => Date.now());
  const [toggleVehicleActive] = useMutation(TOGGLE_VEHICLE_ACTIVE);

  const handleToggleVehicle = async (vehicleId: string) => {
    try {
      await toggleVehicleActive({ variables: { vehicleId } });
      onRefresh();
    } catch {
      notifyDialog(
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
      <StatusTimeline status={summary.profileStatus} />

      {/* ── Section 1: About the driver ── */}
      <Text className="text-xs font-semibold uppercase text-muted tracking-wider mb-2 px-1">
        Giới thiệu
      </Text>
      <View className="bg-surface rounded-2xl border border-border overflow-hidden mb-5">
        <DocumentRow
          icon={UserRound}
          title={`Kinh nghiệm ${profile?.experienceYears ?? 0} năm`}
          subtitle={profile?.bio || 'Thêm vài dòng giới thiệu về bạn'}
          onPress={() => onOpenStep('profile')}
          last
        />
      </View>

      {/* ── Section 2: Driver documents ── */}
      <Text className="text-xs font-semibold uppercase text-muted tracking-wider mb-2 px-1">
        Giấy tờ tài xế
      </Text>
      <View className="bg-surface rounded-2xl border border-border overflow-hidden mb-2.5">
        <DocumentRow
          icon={IdCard}
          title="Căn cước công dân"
          subtitle={documentSubtitle(summary.identity)}
          attention={documentAttention(summary.identity, now)}
          onPress={() =>
            summary.identity ? onOpenDocument(summary.identity) : onOpenStep('identity')
          }
          last={false}
        />
        {summary.licenses.length > 0 ? (
          summary.licenses.map((lic, index) => (
            <DocumentRow
              key={lic.id}
              icon={FileText}
              title={documentTitle(lic)}
              subtitle={documentSubtitle(lic)}
              attention={documentAttention(lic, now)}
              onPress={() => onOpenDocument(lic)}
              last={index === summary.licenses.length - 1}
            />
          ))
        ) : (
          <DocumentRow
            icon={FileText}
            title="Giấy phép lái xe"
            subtitle={documentSubtitle(null)}
            attention="NOT_SUBMITTED"
            onPress={() => onOpenStep('license')}
            last
          />
        )}
      </View>

      {summary.licenses.length > 0 && (
        <Pressable
          onPress={() => onOpenStep('license', { mode: 'add' })}
          accessibilityRole="button"
          className="py-2.5 px-4 rounded-xl border border-dashed border-primary-border bg-surface items-center justify-center flex-row mb-5"
        >
          <UiIcon icon={Plus} size="sm" tone="primary" />
          <Text className="text-xs font-bold text-primary ml-1">Thêm giấy phép lái xe khác</Text>
        </Pressable>
      )}

      {/* ── Section 3: Vehicles ── */}
      <Text className="text-xs font-semibold uppercase text-muted tracking-wider mb-2 px-1">
        Phương tiện
      </Text>
      {summary.vehicles.map((vehicle) => {
        const tileName = vehicleTile(vehicle.vehicleType);
        const needsCavet =
          vehicle.verificationStatus === 'NOT_SUBMITTED' ||
          vehicle.verificationStatus === 'REJECTED';
        return (
          <View key={vehicle.id} className="bg-surface rounded-2xl p-4 border border-border mb-2.5">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1 mr-2">
                <UberTileIcon name={tileName} size={48} />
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
                <Pressable
                  onPress={() => onOpenStep('vehicle', { vehicleId: vehicle.id })}
                  accessibilityRole="button"
                  className={`px-3 py-1 rounded-lg ${
                    vehicle.verificationStatus === 'REJECTED' ? 'bg-danger' : 'bg-primary'
                  }`}
                >
                  <Text className="text-xs font-bold text-on-primary">
                    {vehicle.verificationStatus === 'REJECTED' ? 'Nộp lại cà-vẹt' : 'Nộp cà-vẹt'}
                  </Text>
                </Pressable>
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

      <Pressable
        onPress={() => onOpenStep('vehicle', { mode: 'add' })}
        accessibilityRole="button"
        className="border border-dashed border-primary-border bg-surface rounded-2xl py-3.5 items-center flex-row justify-center"
      >
        <UiIcon icon={Plus} size="sm" tone="primary" />
        <Text className="text-sm font-bold text-primary ml-1.5">Thêm phương tiện mới</Text>
      </Pressable>
    </ScrollView>
  );
}
