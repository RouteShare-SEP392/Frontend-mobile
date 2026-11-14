import { PublishWizardPage } from '@/components/publish/publish-wizard-page';
import { PublishSuspensionModal } from '@/components/publish/publish-suspension-modal';

import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useIsFocused } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { ChevronRight } from 'lucide-react-native';
import {
  Car,
  ShieldCheck,
  Sparkles,
  CircleCheck,
  Clock,
  CircleX,
  RefreshCw,
} from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { colors } from '@/theme/colors';
import { ME_QUERY, type MeQueryResult } from '@/graphql/queries/user.queries';
import { useDriverKyc } from '@/hooks/use-driver-kyc';
import { usePublishTrip } from '@/hooks/use-publish-trip';

import { PublishEligibilityGate } from '@/components/publish/publish-eligibility-gate';
import { usePublishEligibility } from '@/hooks/use-publish-eligibility';

export default function PublishScreen() {
  const router = useRouter();
  const focused = useIsFocused();
  const {
    data,
    loading,
    refetch: refetchMe,
  } = useQuery<MeQueryResult>(ME_QUERY, {
    fetchPolicy: 'cache-first',
  });
  const {
    profile,
    summary,
    vehicles,
    loadingVehicles,
    refetch: refetchKyc,
    refreshing,
  } = useDriverKyc();
  const eligibility = usePublishEligibility(refetchKyc, profile?.suspendedUntil);

  const user = data?.me;
  const isDriverApproved = user?.isDriverApproved === true;

  const wizard = usePublishTrip(vehicles, loadingVehicles, eligibility.revalidate);

  if (eligibility.status === 'ready' && eligibility.suspended && profile?.suspendedUntil) {
    return (
      <View className="flex-1 bg-canvas">
        <View
          testID="publish-suspended-background"
          style={{ flex: 1 }}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <PublishWizardPage
            wizard={wizard}
            onAddVehicle={() =>
              router.push({
                pathname: '/driver-onboarding',
                params: { step: 'vehicle', mode: 'add' },
              })
            }
          />
        </View>
        <PublishSuspensionModal
          visible={focused}
          suspendedUntil={profile.suspendedUntil}
          onAcknowledge={() => router.replace('/(tabs)/')}
        />
      </View>
    );
  }
  if (eligibility.status !== 'ready') {
    return (
      <PublishEligibilityGate
        checking={eligibility.status === 'checking'}
        retrySeconds={eligibility.retrySeconds}
        onRetry={() => void eligibility.refresh()}
      />
    );
  }

  if (loading && !user) {
    return <PublishEligibilityGate checking onRetry={() => void eligibility.refresh()} />;
  }

  // ── Gating: Hồ sơ đang chờ Admin phê duyệt ──
  const isPendingReview =
    !isDriverApproved &&
    summary.hasProfile &&
    (summary.profileStatus === 'PENDING' ||
      summary.identityStatus === 'PENDING' ||
      summary.licenseStatus === 'PENDING');

  if (isPendingReview) {
    return (
      <SafeAreaView className="flex-1 bg-canvas">
        <ScrollView
          className="flex-1 px-5 pt-6"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                refetchMe();
                refetchKyc();
              }}
              colors={[colors.primary]}
            />
          }
        >
          <View className="mb-5">
            <Text className="text-2xl font-bold text-ink">Đăng chuyến đi</Text>
            <Text className="text-xs text-muted mt-1">
              Dành cho tài xế có lộ trình đi sẵn và còn ghế trống
            </Text>
          </View>

          {/* Pending Review Card */}
          <View className="bg-surface rounded-3xl p-6 border border-warning/40 shadow-sm items-center mb-6">
            <View className="w-16 h-16 rounded-full bg-warning-soft items-center justify-center mb-4 border-2 border-warning/40">
              <Icon icon={Clock} size="xl" tone="warning" />
            </View>

            <Text className="text-lg font-bold text-ink text-center">
              Hồ sơ đang chờ Admin xét duyệt
            </Text>

            <Text className="text-xs text-muted text-center mt-2 mb-6 leading-5">
              Hồ sơ đăng ký tài xế (CCCD, GPLX, Phương tiện) của bạn đã được gửi thành công và đang
              được quản trị viên kiểm tra. Bạn sẽ có thể tạo chuyến đi ngay sau khi được duyệt.
            </Text>

            <View className="w-full bg-warning-soft/60 rounded-2xl p-4 mb-6 space-y-2.5">
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-ink font-medium">Căn cước công dân (CCCD)</Text>
                <Text className="text-xs font-bold text-warning-text">
                  {summary.identityStatus === 'APPROVED' ? '✅ Đã duyệt' : '⏳ Chờ duyệt'}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-ink font-medium">Giấy phép lái xe (GPLX)</Text>
                <Text className="text-xs font-bold text-warning-text">
                  {summary.licenseStatus === 'APPROVED' ? '✅ Đã duyệt' : '⏳ Chờ duyệt'}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-ink font-medium">Phương tiện & Cà-vẹt</Text>
                <Text className="text-xs font-bold text-warning-text">
                  {summary.hasApprovedVehicle ? '✅ Đã duyệt' : '⏳ Chờ duyệt'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/driver-onboarding')}
              className="w-full bg-primary py-3.5 rounded-xl items-center justify-center mb-3"
            >
              <Text className="text-white font-bold text-sm">Xem chi tiết hồ sơ tài xế</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                refetchMe();
                refetchKyc();
              }}
              className="w-full bg-surface-muted py-3.5 rounded-xl items-center justify-center flex-row"
            >
              <Icon icon={RefreshCw} size="sm" tone="ink" />
              <Text className="text-ink font-semibold text-sm ml-1.5">Làm mới trạng thái</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Gating: Hồ sơ bị từ chối ──
  if (!isDriverApproved && summary.profileStatus === 'REJECTED') {
    return (
      <SafeAreaView className="flex-1 bg-canvas">
        <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
          <View className="bg-surface rounded-3xl p-6 border border-danger/40 shadow-sm items-center mb-6">
            <View className="w-16 h-16 rounded-full bg-danger-soft items-center justify-center mb-4 border-2 border-danger/40">
              <Icon icon={CircleX} size="xl" tone="danger" />
            </View>
            <Text className="text-lg font-bold text-danger text-center">
              Hồ sơ chưa được phê duyệt
            </Text>
            <Text className="text-xs text-muted text-center mt-2 mb-6 leading-5">
              {profile?.rejectionReason ||
                'Vui lòng kiểm tra lý do và nộp lại giấy tờ để hoàn tất đăng ký.'}
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/driver-onboarding')}
              className="w-full bg-primary py-3.5 rounded-xl items-center justify-center"
            >
              <Text className="text-white font-bold text-sm">Xem và nộp lại giấy tờ</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Soft-Gate: Tài xế chưa gửi đăng ký KYC ──
  if (!isDriverApproved) {
    return (
      <SafeAreaView className="flex-1 bg-canvas">
        <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
          <View className="mb-5">
            <Text className="text-2xl font-bold text-ink">Đăng chuyến đi</Text>
            <Text className="text-xs text-muted mt-1">
              Dành cho tài xế có lộ trình đi sẵn và còn ghế trống
            </Text>
          </View>

          {/* Gate Card */}
          <View className="bg-surface rounded-3xl p-6 border border-border shadow-sm items-center mb-6">
            <View className="w-16 h-16 rounded-full bg-warning-soft items-center justify-center mb-4 border border-warning/40">
              <UberTileIcon name="shield" size={44} />
            </View>

            <Text className="text-lg font-bold text-ink text-center">
              Kích hoạt tài khoản Tài xế
            </Text>

            <Text className="text-xs text-muted text-center mt-2 mb-6 leading-5">
              Để bảo vệ an toàn cho cả hai bên và tuân thủ quy chuẩn san sẻ chi phí, RouteShare yêu
              cầu tài xế hoàn tất xác thực CCCD, Giấy phép lái xe và Phương tiện kèm cà-vẹt trước
              khi đăng chuyến đi.
            </Text>

            {/* Checklist items */}
            <View className="w-full bg-surface-muted rounded-2xl p-4 mb-6 space-y-3">
              <TouchableOpacity
                onPress={() => router.push('/driver-onboarding')}
                className="flex-row items-center justify-between py-2 border-b border-border"
              >
                <View className="flex-row items-center flex-1">
                  <Icon icon={ShieldCheck} size="md" tone="primary" />
                  <View className="ml-2.5 flex-1">
                    <Text className="text-xs font-bold text-ink">1. Hồ sơ CCCD & GPLX</Text>
                    <Text className="text-[11px] text-muted">
                      Tải ảnh 2 mặt & thông tin bằng lái
                    </Text>
                  </View>
                </View>
                <Icon icon={ChevronRight} size="sm" tone="muted" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/driver-onboarding')}
                className="flex-row items-center justify-between py-2"
              >
                <View className="flex-row items-center flex-1">
                  <Icon icon={Car} size="md" tone="info" />
                  <View className="ml-2.5 flex-1">
                    <Text className="text-xs font-bold text-ink">2. Phương tiện & Cà-vẹt</Text>
                    <Text className="text-[11px] text-muted">
                      Đăng ký thông tin xe và giấy lưu hành
                    </Text>
                  </View>
                </View>
                <Icon icon={ChevronRight} size="sm" tone="muted" />
              </TouchableOpacity>
            </View>

            {/* Action Buttons */}
            <TouchableOpacity
              onPress={() => router.push('/driver-onboarding')}
              className="w-full bg-primary py-3.5 rounded-xl items-center justify-center mb-3"
            >
              <Text className="text-white font-bold text-sm">Đăng ký làm tài xế</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/driver-onboarding')}
              className="w-full bg-surface-muted py-3.5 rounded-xl items-center justify-center"
            >
              <Text className="text-ink font-semibold text-sm">Xem trạng thái hồ sơ</Text>
            </TouchableOpacity>
          </View>

          {/* Info footer */}
          <View className="bg-primary-soft border border-primary-border rounded-2xl p-4 mb-8 flex-row items-start">
            <View className="mt-0.5">
              <Icon icon={Sparkles} size="md" tone="primary" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-xs font-bold text-primary-dark">Xét duyệt nhanh chóng</Text>
              <Text className="text-[11px] text-primary mt-0.5 leading-4">
                Đội ngũ kiểm duyệt RouteShare hỗ trợ xác minh thông tin trong vòng vài giờ làm việc.
                Bạn sẽ nhận được thông báo ngay khi hồ sơ được duyệt.
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Success State ──
  if (wizard.submissionSuccess) {
    return (
      <SafeAreaView className="flex-1 bg-canvas items-center justify-center px-5">
        <View className="bg-surface rounded-3xl p-6 items-center border border-border shadow-md w-full max-w-sm">
          <View className="w-16 h-16 rounded-full bg-primary-soft items-center justify-center mb-3">
            <Icon icon={CircleCheck} size="xl" tone="primary" />
          </View>
          <Text className="text-xl font-bold text-ink text-center">Đăng chuyến thành công!</Text>
          <Text className="text-xs text-muted text-center mt-1 leading-5">
            Lộ trình của bạn đã được xuất bản lên RouteShare. Hành khách có thể tìm thấy và gửi yêu
            cầu ghép xe.
          </Text>

          {/* Trip Summary Card */}
          <View className="w-full bg-surface-muted rounded-2xl p-4 my-4 border border-border">
            <View className="flex-row items-center mb-2">
              <View className="w-2.5 h-2.5 rounded-full bg-primary mr-2" />
              <Text className="text-xs text-ink font-semibold flex-1" numberOfLines={1}>
                {wizard.origin?.label}
              </Text>
            </View>
            <View className="flex-row items-center mb-3">
              <View className="w-2.5 h-2.5 rounded-sm bg-accent border border-brand-900 mr-2" />
              <Text className="text-xs text-ink font-semibold flex-1" numberOfLines={1}>
                {wizard.destination?.label}
              </Text>
            </View>

            <View className="h-[1px] bg-border my-2" />

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Icon icon={Clock} size="xs" tone="muted" />
                <Text className="text-[11px] text-muted ml-1 font-medium">
                  {wizard.departureTimeStr} - {wizard.departureDate.toLocaleDateString('vi-VN')}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Icon icon={Car} size="xs" tone="muted" />
                <Text className="text-[11px] text-muted ml-1 font-medium">
                  {wizard.selectedVehicle?.plateNumber}
                </Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <TouchableOpacity
            onPress={() => {
              wizard.resetWizard();
              router.push('/(tabs)/my-trips');
            }}
            className="w-full bg-primary py-3.5 rounded-xl items-center justify-center"
          >
            <Text className="text-white font-bold text-sm">Xem chuyến đi của tôi</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={wizard.resetWizard}
            className="w-full bg-surface-muted py-3 rounded-xl items-center justify-center mt-2.5"
          >
            <Text className="text-ink font-semibold text-xs">Đăng thêm chuyến khác</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <PublishWizardPage
      wizard={wizard}
      onAddVehicle={() =>
        router.push({ pathname: '/driver-onboarding', params: { step: 'vehicle', mode: 'add' } })
      }
    />
  );
}
