import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, type Href } from 'expo-router';
import {
  Bike,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  IdCard,
  Plus,
  ShieldCheck,
  UserRound,
  XCircle,
} from 'lucide-react-native';
import type { VerificationStatus } from '@/graphql/queries/driver.queries';
import { LICENSE_CLASSES, VEHICLE_TYPES } from '@/constants/driver-kyc';
import { useDriverKyc } from '@/hooks/use-driver-kyc';
import { KycItemCard } from '@/components/driver-kyc/kyc-item-card';
import { colors } from '@/theme/colors';

/** "Nộp ngay" for missing documents, "Nộp lại" for rejected ones, nothing otherwise. */
function actionFor(status: VerificationStatus): string | undefined {
  if (status === 'NOT_SUBMITTED') return 'Nộp ngay';
  if (status === 'REJECTED') return 'Nộp lại';
  return undefined;
}

function maskNumber(value?: string | null): string {
  if (!value) return '';
  return value.length > 4 ? `•••• ${value.slice(-4)}` : value;
}

/** Driver status screen: overall state + one card per reviewable item. */
export default function DriverProfileScreen() {
  const router = useRouter();
  const { profile, summary, initialLoading, refreshing, refetch } = useDriverKyc();

  const openStep = (step: string, vehicleId?: string) =>
    router.push({
      pathname: '/driver-onboarding',
      params: vehicleId ? { step, vehicleId } : { step },
    } as Href);

  if (initialLoading) {
    return (
      <SafeAreaView className="flex-1 bg-canvas items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const isIncomplete = summary.hasProfile && summary.nextStep !== null;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-canvas items-center justify-center mr-2 active:bg-gray-100"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <ChevronLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-ink flex-1">Hồ sơ tài xế</Text>
      </View>

      <ScrollView
        className="flex-1 px-4 pt-4"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing && !initialLoading}
            onRefresh={() => refetch()}
            colors={[colors.primary]}
          />
        }
      >
        {!summary.hasProfile ? (
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
            <View className="w-12 h-12 rounded-2xl bg-brand-50 items-center justify-center mb-3">
              <ShieldCheck size={26} color={colors.primary} />
            </View>
            <Text className="text-lg font-bold text-ink">Trở thành tài xế</Text>
            <Text className="text-xs text-muted mt-1 mb-4 leading-5">
              Có lịch trình đi sẵn và còn ghế trống? Đăng ký để chia sẻ chỗ ngồi và san sẻ chi phí
              xăng xe với hành khách cùng đường.
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/driver-onboarding')}
              className="bg-brand-700 py-3.5 rounded-xl items-center active:bg-brand-900"
              accessibilityRole="button"
            >
              <Text className="text-white font-bold text-sm">Bắt đầu đăng ký</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <OverallStatusCard
              status={summary.profileStatus}
              hasApprovedVehicle={summary.hasApprovedVehicle}
              rejectionReason={profile?.rejectionReason}
            />

            {isIncomplete && (
              <TouchableOpacity
                onPress={() => router.push('/driver-onboarding')}
                className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4 flex-row items-center"
                accessibilityRole="button"
              >
                <View className="flex-1">
                  <Text className="text-sm font-bold text-amber-800">Chưa hoàn tất đăng ký</Text>
                  <Text className="text-xs text-amber-700 mt-0.5">
                    Còn giấy tờ chưa nộp. Tiếp tục để được xét duyệt.
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.warning} />
              </TouchableOpacity>
            )}

            <Text className="text-xs font-bold uppercase text-muted mb-2 ml-1">Thông tin</Text>
            <KycItemCard
              Icon={UserRound}
              title={`Kinh nghiệm lái xe: ${profile?.experienceYears ?? 0} năm`}
              details={[profile?.bio || 'Chưa có giới thiệu']}
              actionLabel="Sửa thông tin"
              onAction={() => openStep('profile')}
            />

            <Text className="text-xs font-bold uppercase text-muted mt-2 mb-2 ml-1">Giấy tờ</Text>
            <KycItemCard
              Icon={IdCard}
              title="Căn cước công dân"
              status={summary.identityStatus}
              details={
                summary.identity ? [`Số: ${maskNumber(summary.identity.documentNumber)}`] : []
              }
              rejectReason={summary.identity?.rejectReason}
              actionLabel={actionFor(summary.identityStatus)}
              onAction={() => openStep('identity')}
            />
            {summary.licenses.length > 0 ? (
              summary.licenses.map((lic) => {
                const label = LICENSE_CLASSES.find((c) => c.value === lic.licenseClass);
                return (
                  <KycItemCard
                    key={lic.id}
                    Icon={FileText}
                    title={
                      lic.licenseClass
                        ? `Giấy phép lái xe (Hạng ${lic.licenseClass})`
                        : 'Giấy phép lái xe'
                    }
                    status={lic.status}
                    details={[
                      label?.label ?? `Hạng ${lic.licenseClass ?? '—'}`,
                      `Số: ${maskNumber(lic.documentNumber)}`,
                    ]}
                    rejectReason={lic.rejectReason}
                    actionLabel={actionFor(lic.status)}
                    onAction={() =>
                      router.push({
                        pathname: '/driver-onboarding',
                        params: { step: 'license', licenseId: lic.id },
                      })
                    }
                  />
                );
              })
            ) : (
              <KycItemCard
                Icon={FileText}
                title="Giấy phép lái xe"
                status="NOT_SUBMITTED"
                details={[]}
                actionLabel={actionFor('NOT_SUBMITTED')}
                onAction={() => openStep('license')}
              />
            )}

            {summary.licenses.length > 0 && (
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: '/driver-onboarding',
                    params: { step: 'license', mode: 'add' },
                  })
                }
                className="py-2.5 px-4 rounded-xl border border-dashed border-brand-700 bg-brand-50/60 items-center justify-center mb-3 flex-row active:bg-brand-100"
              >
                <Plus size={16} color={colors.primary} />
                <Text className="text-xs font-bold text-brand-700 ml-1.5">
                  + Thêm giấy phép lái xe khác
                </Text>
              </TouchableOpacity>
            )}

            <View className="flex-row items-center justify-between mt-2 mb-2 mx-1">
              <Text className="text-xs font-bold uppercase text-muted">Phương tiện</Text>
              {summary.vehicles.length > 0 && (
                <TouchableOpacity onPress={() => router.push('/vehicles')}>
                  <Text className="text-xs font-semibold text-brand-700">Quản lý xe</Text>
                </TouchableOpacity>
              )}
            </View>
            {summary.vehicles.map((vehicle) => (
              <KycItemCard
                key={vehicle.id}
                Icon={vehicle.vehicleType === 'MOTORBIKE' ? Bike : Car}
                title={`${vehicle.make} ${vehicle.model}`}
                status={vehicle.verificationStatus}
                details={[
                  `${vehicle.plateNumber} · ${
                    VEHICLE_TYPES.find((t) => t.id === vehicle.vehicleType)?.label ?? ''
                  }`,
                ]}
                rejectReason={vehicle.rejectReason}
                actionLabel={
                  vehicle.verificationStatus === 'NOT_SUBMITTED'
                    ? 'Nộp cà-vẹt'
                    : vehicle.verificationStatus === 'REJECTED'
                      ? 'Nộp lại cà-vẹt'
                      : undefined
                }
                onAction={() => openStep('vehicle', vehicle.id)}
              />
            ))}
            <TouchableOpacity
              onPress={() => openStep('vehicle')}
              className="border border-dashed border-brand-200 bg-white rounded-2xl py-3.5 items-center mb-8"
              accessibilityRole="button"
            >
              <Text className="text-sm font-semibold text-brand-700">+ Thêm phương tiện</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function OverallStatusCard({
  status,
  hasApprovedVehicle,
  rejectionReason,
}: {
  status: VerificationStatus;
  hasApprovedVehicle: boolean;
  rejectionReason?: string | null;
}) {
  if (status === 'APPROVED') {
    return (
      <View className="bg-brand-700 rounded-3xl p-5 mb-4">
        <View className="flex-row items-center">
          <ShieldCheck size={22} color={colors.accent} />
          <Text className="text-base font-bold text-white ml-2">Bạn đã là tài xế</Text>
        </View>
        <Text className="text-xs text-white/80 mt-1.5 leading-5">
          {hasApprovedVehicle
            ? 'Vào tab "Đăng chuyến" để chia sẻ chuyến đi của bạn.'
            : 'Cần ít nhất một xe đã được duyệt cà-vẹt để đăng chuyến.'}
        </Text>
      </View>
    );
  }

  if (status === 'REJECTED') {
    return (
      <View className="bg-red-50 border border-red-200 rounded-3xl p-5 mb-4">
        <View className="flex-row items-center">
          <XCircle size={20} color={colors.danger} />
          <Text className="text-base font-bold text-red-800 ml-2">Hồ sơ bị từ chối</Text>
        </View>
        <Text className="text-xs text-red-700 mt-1.5 leading-5">
          {rejectionReason || 'Vui lòng xem lý do ở từng giấy tờ bên dưới và nộp lại.'}
        </Text>
      </View>
    );
  }

  return (
    <View className="bg-amber-50 border border-amber-200 rounded-3xl p-5 mb-4">
      <View className="flex-row items-center">
        <Clock size={20} color={colors.warning} />
        <Text className="text-base font-bold text-amber-800 ml-2">
          {status === 'PENDING' ? 'Đang chờ duyệt' : 'Chưa gửi hồ sơ'}
        </Text>
      </View>
      <Text className="text-xs text-amber-700 mt-1.5 leading-5">
        Bạn trở thành tài xế khi cả CCCD và GPLX được duyệt.
      </Text>
    </View>
  );
}
