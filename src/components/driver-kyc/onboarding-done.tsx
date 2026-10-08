import React from 'react';
import { View, Text } from 'react-native';
import { CheckCircle2, Clock } from 'lucide-react-native';
import { StepFooter } from './step-footer';
import { colors } from '@/theme/colors';

interface Props {
  /** AUTO_APPROVE_KYC on the backend can approve everything immediately. */
  isApproved: boolean;
  hasVehicle: boolean;
  onViewStatus: () => void;
  onGoHome: () => void;
}

export function OnboardingDone({ isApproved, hasVehicle, onViewStatus, onGoHome }: Props) {
  return (
    <>
      <View className="flex-1 items-center justify-center px-8">
        <View
          className={`w-20 h-20 rounded-full items-center justify-center mb-5 ${
            isApproved ? 'bg-brand-50' : 'bg-amber-50'
          }`}
        >
          {isApproved ? (
            <CheckCircle2 size={40} color={colors.primary} />
          ) : (
            <Clock size={40} color={colors.warning} />
          )}
        </View>
        <Text className="text-xl font-bold text-ink text-center">
          {isApproved ? 'Bạn đã là tài xế RouteShare!' : 'Đã gửi hồ sơ'}
        </Text>
        <Text className="text-sm text-muted text-center mt-2 leading-5">
          {isApproved
            ? 'Tab "Đăng chuyến" đã sẵn sàng ở thanh điều hướng.'
            : 'Hồ sơ của bạn đang được xét duyệt, thường trong vài giờ làm việc. Bạn sẽ nhận được thông báo khi có kết quả.'}
        </Text>
        {!hasVehicle && (
          <Text className="text-xs text-amber-700 text-center mt-4 leading-5">
            Bạn chưa thêm phương tiện. Hãy thêm xe trong “Hồ sơ tài xế” để có thể đăng chuyến.
          </Text>
        )}
      </View>
      <StepFooter
        primaryLabel="Xem hồ sơ tài xế"
        onPrimary={onViewStatus}
        secondaryLabel="Về trang chủ"
        onSecondary={onGoHome}
      />
    </>
  );
}
