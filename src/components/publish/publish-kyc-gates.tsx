import React from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Car, CircleX, Clock, RefreshCw, ShieldCheck, Sparkles } from '@/components/ui/solid-icons';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { colors } from '@/theme/colors';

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
    <SafeAreaView className="flex-1 bg-canvas">
      <ScrollView
        className="flex-1 px-5 pt-6"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >
        <View className="mb-5">
          <Text className="text-2xl font-bold text-ink">Đăng chuyến đi</Text>
          <Text className="text-xs text-muted mt-1">
            Dành cho tài xế có lộ trình đi sẵn và còn ghế trống
          </Text>
        </View>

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
    <SafeAreaView className="flex-1 bg-canvas">
      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
        <View className="mb-5">
          <Text className="text-2xl font-bold text-ink">Đăng chuyến đi</Text>
          <Text className="text-xs text-muted mt-1">
            Dành cho tài xế có lộ trình đi sẵn và còn ghế trống
          </Text>
        </View>

        <View className="bg-surface rounded-3xl p-6 border border-border shadow-sm items-center mb-6">
          <View className="w-16 h-16 rounded-full bg-warning-soft items-center justify-center mb-4 border border-warning/40">
            <UberTileIcon name="shield" size={44} />
          </View>

          <Text className="text-lg font-bold text-ink text-center">Kích hoạt tài khoản Tài xế</Text>

          <Text className="text-xs text-muted text-center mt-2 mb-6 leading-5">
            Để bảo vệ an toàn cho cả hai bên và tuân thủ quy chuẩn san sẻ chi phí, RouteShare yêu
            cầu tài xế hoàn tất xác thực CCCD, Giấy phép lái xe và Phương tiện kèm cà-vẹt trước khi
            đăng chuyến đi.
          </Text>

          <View className="w-full bg-surface-muted rounded-2xl p-4 mb-6 space-y-3">
            <Pressable
              onPress={onOpenOnboarding}
              accessibilityRole="button"
              className="flex-row items-center justify-between py-2 border-b border-border"
            >
              <View className="flex-row items-center flex-1">
                <Icon icon={ShieldCheck} size="md" tone="primary" />
                <View className="ml-2.5 flex-1">
                  <Text className="text-xs font-bold text-ink">1. Hồ sơ CCCD & GPLX</Text>
                  <Text className="text-[11px] text-muted">Tải ảnh 2 mặt & thông tin bằng lái</Text>
                </View>
              </View>
              <Icon icon={ChevronRight} size="sm" tone="muted" />
            </Pressable>

            <Pressable
              onPress={onOpenOnboarding}
              accessibilityRole="button"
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
            </Pressable>
          </View>

          <Button size="lg" fullWidth className="mb-3" onPress={onOpenOnboarding}>
            Đăng ký làm tài xế
          </Button>

          <Button variant="outline" size="lg" fullWidth onPress={onOpenOnboarding}>
            Xem trạng thái hồ sơ
          </Button>
        </View>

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
