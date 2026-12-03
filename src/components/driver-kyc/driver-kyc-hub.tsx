import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, RefreshControl } from 'react-native';
import { ChevronRight, Plus, QrCode } from 'lucide-react-native';
import { FileText, IdCard, Star } from '@/components/ui/solid-icons';
import { Icon as UiIcon } from '@/components/ui/icon';
import { Avatar } from '@/components/ui/primitives';
import { useAuth } from '@/context/auth.context';
import type {
  DriverProfileData,
  DriverVerificationItem,
  VehicleItem,
} from '@/graphql/queries/driver.queries';
import { useToggleVehicleActive } from '@/hooks/use-toggle-vehicle-active';
import {
  ATTENTION_LABEL,
  documentAttention,
  documentTitle,
  formatMonthYear,
  maskDocumentNumber,
} from '@/lib/driver-document';
import type { DriverKycSummary, OnboardingStep } from '@/lib/driver-kyc';
import { colors } from '@/theme/colors';
import { AccountStatusCard } from './account-status-card';
import { AttentionPill, DocumentRow } from './document-row';
import { KycStatusBadge, VERIFICATION_STATUS_LABEL } from './kyc-status-badge';
import { RejectionNotice } from './rejection-notice';
import { VehicleActionsSheet } from './vehicle-actions-sheet';
import { VehicleCard } from './vehicle-card';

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
  onOpenReceivingAccount?: () => void;
}

/**
 * Expired/expiring wins over the review status. An approved, valid document is the normal
 * state and shows no badge (the label stays for screen readers); others need attention.
 */
function documentBadge(doc: DriverVerificationItem | null, now: number) {
  const attention = documentAttention(doc, now);
  if (attention === 'EXPIRED' || attention === 'EXPIRING') {
    return { node: <AttentionPill attention={attention} />, label: ATTENTION_LABEL[attention] };
  }
  const status = doc?.status ?? 'NOT_SUBMITTED';
  return {
    node: status === 'APPROVED' ? null : <KycStatusBadge status={status} />,
    label: VERIFICATION_STATUS_LABEL[status],
  };
}

function DocumentItem({
  doc,
  icon,
  fallbackTitle,
  now,
  onPress,
  last,
}: {
  doc: DriverVerificationItem | null;
  icon: typeof IdCard;
  fallbackTitle: string;
  now: number;
  onPress: () => void;
  last?: boolean;
}) {
  const badge = documentBadge(doc, now);
  const expiry = formatMonthYear(doc?.expiresAt);
  return (
    <DocumentRow
      icon={icon}
      title={doc ? documentTitle(doc) : fallbackTitle}
      subtitle={doc ? maskDocumentNumber(doc.documentNumber) : 'Chưa nộp giấy tờ'}
      detail={expiry ? `Hạn sử dụng: ${expiry}` : undefined}
      badge={badge.node}
      badgeLabel={badge.label}
      note={doc?.status === 'REJECTED' ? <RejectionNotice reason={doc.rejectReason} /> : undefined}
      onPress={onPress}
      last={last}
    />
  );
}

/** Section heading (a plain block Text; a flex-row title clips its last word on Android). */
function HubSection({ title }: { title: string }) {
  return (
    <Text accessibilityRole="header" className="text-base font-bold text-ink mt-6 mb-2.5 px-1">
      {title}
    </Text>
  );
}

/** Full-width dashed "+ Thêm …" action shared by the documents and vehicles sections. */
function AddButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="min-h-12 rounded-2xl border border-dashed border-primary-border bg-surface items-center justify-center flex-row active:bg-primary-soft"
    >
      <UiIcon icon={Plus} size="sm" tone="primary" />
      <Text className="text-[15px] font-semibold text-primary ml-1.5">{label}</Text>
    </Pressable>
  );
}

/**
 * Driver profile & vehicles: account status, driver info, documents and vehicles.
 * Verification (badge) and usage (Đang/Ngừng sử dụng) are shown separately for vehicles;
 * usage is changed from the vehicle sheet, approved vehicles only.
 */
export function DriverKycHub({
  profile,
  summary,
  refreshing,
  onRefresh,
  onOpenStep,
  onOpenDocument,
  onOpenReceivingAccount,
}: Props) {
  // Read once per render of the list; used for expiry and suspension checks.
  const [now] = useState(() => Date.now());
  const { user } = useAuth();
  const { toggleVehicle, pendingId } = useToggleVehicleActive();
  const [sheetVehicleId, setSheetVehicleId] = useState<string | null>(null);
  // Read from the live list so the sheet shows the server state after a toggle.
  const sheetVehicle: VehicleItem | null =
    summary.vehicles.find((v) => v.id === sheetVehicleId) ?? null;

  const reviewCount = user?.reviewCountAsDriver ?? 0;
  const rating = user?.ratingAsDriver;
  const showRating = reviewCount > 0 && typeof rating === 'number' && rating > 0;

  const openPaper = (vehicle: VehicleItem) => {
    setSheetVehicleId(null);
    onOpenStep('vehicle', { vehicleId: vehicle.id });
  };

  return (
    <>
      <ScrollView
        className="flex-1 px-4 pt-4"
        // Room below the last button so nothing floating can cover it.
        contentContainerStyle={{ paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >
        <AccountStatusCard
          status={summary.profileStatus}
          rejectionReason={profile?.rejectionReason}
          suspendedUntil={profile?.suspendedUntil}
          now={now}
        />

        {/* ── Driver info ── */}
        <HubSection title="Thông tin tài xế" />
        <Pressable
          onPress={() => onOpenStep('profile')}
          accessibilityRole="button"
          accessibilityLabel="Thông tin tài xế, xem hoặc chỉnh sửa"
          className="bg-surface rounded-[20px] border border-border p-4 flex-row items-center active:bg-canvas"
        >
          {/* Same photo as the Account tab; initials when there is none or it fails to load. */}
          <Avatar name={user?.fullName || 'Tài xế'} uri={user?.avatarUrl} size={48} />
          <View className="flex-1 ml-3 mr-2">
            <Text className="text-[15px] font-semibold text-ink">
              Kinh nghiệm {profile?.experienceYears ?? 0} năm
            </Text>
            <Text
              className={`text-sm mt-0.5 leading-5 ${profile?.bio ? 'text-muted' : 'text-primary'}`}
              numberOfLines={2}
            >
              {profile?.bio || 'Thêm vài dòng giới thiệu về bạn'}
            </Text>
            {showRating ? (
              <View className="flex-row items-center mt-1.5">
                <UiIcon icon={Star} size="xs" tone="star" />
                <Text className="text-sm font-semibold text-ink ml-1">{rating!.toFixed(1)}</Text>
                <Text className="text-sm text-muted ml-1">· {reviewCount} đánh giá</Text>
              </View>
            ) : null}
          </View>
          <UiIcon icon={ChevronRight} size="sm" tone="subtle" />
        </Pressable>

        {/* ── Driver documents ── */}
        {onOpenReceivingAccount ? (
          <>
            <HubSection title="Thanh toán" />
            <DocumentRow
              icon={QrCode}
              title="Nhận cước qua VietQR"
              subtitle="Khách chuyển khoản trực tiếp cho bạn"
              onPress={onOpenReceivingAccount}
              last
            />
          </>
        ) : null}

        <HubSection title="Giấy tờ tài xế" />
        <View className="bg-surface rounded-[20px] border border-border overflow-hidden mb-3">
          <DocumentItem
            doc={summary.identity}
            icon={IdCard}
            fallbackTitle="Căn cước công dân"
            now={now}
            onPress={() =>
              summary.identity ? onOpenDocument(summary.identity) : onOpenStep('identity')
            }
          />
          {summary.licenses.length > 0 ? (
            summary.licenses.map((lic, index) => (
              <DocumentItem
                key={lic.id}
                doc={lic}
                icon={FileText}
                fallbackTitle="Giấy phép lái xe"
                now={now}
                onPress={() => onOpenDocument(lic)}
                last={index === summary.licenses.length - 1}
              />
            ))
          ) : (
            <DocumentItem
              doc={null}
              icon={FileText}
              fallbackTitle="Giấy phép lái xe"
              now={now}
              onPress={() => onOpenStep('license')}
              last
            />
          )}
        </View>
        {summary.licenses.length > 0 && (
          <AddButton
            label="Thêm giấy phép lái xe"
            onPress={() => onOpenStep('license', { mode: 'add' })}
          />
        )}

        {/* ── Vehicles ── */}
        <HubSection title="Phương tiện" />
        {summary.vehicles.length === 0 ? (
          <Text className="text-sm text-muted mb-3 px-1">
            Chưa có phương tiện. Thêm xe để đăng chuyến đi.
          </Text>
        ) : (
          summary.vehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onOpen={() => setSheetVehicleId(vehicle.id)}
              onSubmitPaper={() => openPaper(vehicle)}
            />
          ))
        )}
        <AddButton
          label="Thêm phương tiện mới"
          onPress={() => onOpenStep('vehicle', { mode: 'add' })}
        />
      </ScrollView>

      <VehicleActionsSheet
        vehicle={sheetVehicle}
        toggling={!!sheetVehicle && pendingId === sheetVehicle.id}
        onClose={() => setSheetVehicleId(null)}
        onUpdatePaper={openPaper}
        onToggleUsage={(v) => void toggleVehicle(v.id)}
      />
    </>
  );
}
