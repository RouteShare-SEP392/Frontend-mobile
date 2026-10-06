import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Car, FileText, IdCard, ShieldCheck, UserRound } from 'lucide-react-native';
import { StepFooter } from './step-footer';
import { colors } from '@/theme/colors';

const REQUIREMENTS = [
  { Icon: UserRound, title: 'Thông tin tài xế', detail: 'Số năm kinh nghiệm, giới thiệu ngắn' },
  { Icon: IdCard, title: 'Căn cước công dân', detail: 'Ảnh rõ nét 2 mặt, số CCCD 12 chữ số' },
  { Icon: FileText, title: 'Giấy phép lái xe', detail: 'Hạng bằng phù hợp loại xe, ảnh 2 mặt' },
  { Icon: Car, title: 'Phương tiện & cà-vẹt', detail: 'Có thể bổ sung sau, cần để đăng chuyến' },
];

export function OnboardingIntro({ onStart }: { onStart: () => void }) {
  return (
    <>
      <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
        <View className="w-14 h-14 rounded-2xl bg-brand-50 items-center justify-center mb-4">
          <ShieldCheck size={28} color={colors.primary} />
        </View>
        <Text className="text-2xl font-bold text-ink">Trở thành tài xế RouteShare</Text>
        <Text className="text-sm text-muted mt-2 leading-5">
          Bạn đã có lịch trình đi sẵn và còn ghế trống? Chia sẻ chỗ ngồi để san sẻ chi phí xăng xe
          với hành khách cùng đường. Đây không phải dịch vụ chở khách kinh doanh.
        </Text>

        <Text className="text-xs font-bold uppercase text-muted mt-6 mb-3">Bạn cần chuẩn bị</Text>
        <View className="bg-white rounded-3xl border border-gray-100 shadow-sm mb-4">
          {REQUIREMENTS.map(({ Icon, title, detail }, i) => (
            <View
              key={title}
              className={`flex-row items-center p-4 ${
                i < REQUIREMENTS.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <View className="w-9 h-9 rounded-xl bg-brand-50 items-center justify-center mr-3">
                <Icon size={18} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-ink">{title}</Text>
                <Text className="text-xs text-muted mt-0.5">{detail}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text className="text-[11px] text-muted leading-4 mb-8">
          Giấy tờ chỉ dùng để xác minh danh tính và được lưu trữ an toàn. Hồ sơ thường được duyệt
          trong vài giờ làm việc.
        </Text>
      </ScrollView>
      <StepFooter primaryLabel="Bắt đầu đăng ký" onPrimary={onStart} />
    </>
  );
}
