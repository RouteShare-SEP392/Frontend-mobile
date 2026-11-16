import React from 'react';
import { Image, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Car, CircleX, Clock, RefreshCw, ShieldCheck, Sparkles } from '@/components/ui/solid-icons';
import { colors } from '@/theme/colors';

function PublishGateHeader() {
  const router = useRouter();
  return (
    <ScreenHeader
      title="Đăng chuyến"
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
    />
  );
}

interface KycSummary {
  identityStatus?: string | null;
  licenseStatus?: string | null;
  hasApprovedVehicle?: boolean;
}

export function PublishPendingReviewView({
  summary,
  refreshing,
  onRefresh,
  onOpenOnboarding,
}: {
  summary: KycSummary;
  refreshing: boolean;
  onRefresh: () => void;
  onOpenOnboarding: () => void;
}) {
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <PublishGateHeader />
      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >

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

          <Button size="lg" fullWidth className="mb-3" onPress={onOpenOnboarding}>
            Xem chi tiết hồ sơ tài xế
          </Button>

          <Button variant="outline" leftIcon={RefreshCw} size="lg" fullWidth onPress={onRefresh}>
            Làm mới trạng thái
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function PublishRejectedView({
  rejectionReason,
  onOpenOnboarding,
}: {
  rejectionReason?: string | null;
  onOpenOnboarding: () => void;
}) {
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <PublishGateHeader />
      <ScrollView className="flex-1 px-5 pt-4" showsVerticalScrollIndicator={false}>
        <View className="bg-surface rounded-3xl p-6 border border-danger/40 shadow-sm items-center mb-6">
          <View className="w-16 h-16 rounded-full bg-danger-soft items-center justify-center mb-4 border-2 border-danger/40">
            <Icon icon={CircleX} size="xl" tone="danger" />
          </View>
          <Text className="text-lg font-bold text-danger text-center">
            Hồ sơ chưa được phê duyệt
          </Text>
          <Text className="text-xs text-muted text-center mt-2 mb-6 leading-5">
            {rejectionReason || 'Vui lòng kiểm tra lý do và nộp lại giấy tờ để hoàn tất đăng ký.'}
          </Text>
          <Button size="lg" fullWidth onPress={onOpenOnboarding}>
            Xem và nộp lại giấy tờ
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function PublishOnboardingGateView({ onOpenOnboarding }: { onOpenOnboarding: () => void }) {
  return (
    <SafeAreaView className="flex-1 bg-surface" edges={['top']}>
      <PublishGateHeader />
      <ScrollView
        className="flex-1 px-5 pt-4"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center pt-2 pb-6">
          <Image
            source={require('../../../assets/routeshare-logo.png')}
            className="w-24 h-24 rounded-3xl mb-5"
            resizeMode="contain"
            accessibilityLabel="Logo RouteShare"
          />

          <Text className="text-xl font-bold text-ink text-center">
            Kích hoạt tài khoản Tài xế
          </Text>

          <Text className="text-sm text-muted text-center mt-2.5 leading-5 px-2">
            Để bảo vệ an toàn cho cả hai bên và tuân thủ quy chuẩn san sẻ chi phí, RouteShare yêu
            cầu tài xế hoàn tất xác thực CCCD, Giấy phép lái xe và Phương tiện kèm cà-vẹt trước khi
            đăng chuyến đi.
          </Text>
        </View>

        <View className="gap-3 mb-6">
          <Pressable
            onPress={onOpenOnboarding}
            accessibilityRole="button"
            className="flex-row items-center rounded-2xl border border-neutral-200 bg-surface px-4 py-4 active:bg-surface-muted"
          >
            <View className="w-8 items-center justify-center mr-3">
              <Icon icon={ShieldCheck} size="lg" tone="primary" />
            </View>
            <View className="flex-1 mr-2">
              <Text className="text-[15px] font-bold text-ink">1. Hồ sơ CCCD & GPLX</Text>
              <Text className="text-xs text-muted mt-0.5">
                Tải ảnh 2 mặt & thông tin bằng lái
              </Text>
            </View>
            <Icon icon={ChevronRight} size="md" tone="muted" />
          </Pressable>

          <Pressable
            onPress={onOpenOnboarding}
            accessibilityRole="button"
            className="flex-row items-center rounded-2xl border border-neutral-200 bg-surface px-4 py-4 active:bg-surface-muted"
          >
            <View className="w-8 items-center justify-center mr-3">
              <Icon icon={Car} size="lg" tone="info" />
            </View>
            <View className="flex-1 mr-2">
              <Text className="text-[15px] font-bold text-ink">2. Phương tiện & Cà-vẹt</Text>
              <Text className="text-xs text-muted mt-0.5">
                Đăng ký thông tin xe và giấy lưu hành
              </Text>
            </View>
            <Icon icon={ChevronRight} size="md" tone="muted" />
          </Pressable>
        </View>

        <Button size="lg" fullWidth className="mb-3" onPress={onOpenOnboarding}>
          Đăng ký làm tài xế
        </Button>

        <Button variant="outline" size="lg" fullWidth onPress={onOpenOnboarding}>
          Xem trạng thái hồ sơ
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}
