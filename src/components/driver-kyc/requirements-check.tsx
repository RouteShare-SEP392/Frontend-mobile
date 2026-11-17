import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Car, FileText, IdCard, Phone } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import type { LucideIcon } from 'lucide-react-native';
import { StepFooter } from './step-footer';

const REQUIREMENTS: { icon: LucideIcon; title: string; hint: string }[] = [
  { icon: IdCard, title: 'Căn cước công dân gắn chip', hint: 'Bản gốc, còn hạn sử dụng' },
  {
    icon: FileText,
    title: 'Giấy phép lái xe phù hợp',
    hint: 'Hạng A1/A2 cho xe máy, hạng B trở lên cho ô tô',
  },
  { icon: Car, title: 'Xe và cà-vẹt (giấy đăng ký xe)', hint: 'Xe bạn dùng để đi chung' },
  { icon: Phone, title: 'Số điện thoại đã xác thực', hint: 'Để khách và RouteShare liên hệ' },
];

/** ① "Before we proceed": what a driver needs at hand before registering. */
export function RequirementsCheck({
  onReady,
  onNotReady,
}: {
  onReady: () => void;
  onNotReady: () => void;
}) {
  return (
    <>
      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
        <Text className="text-xs font-semibold text-muted">Trước khi bắt đầu</Text>
        <Text className="mt-1 text-2xl font-bold text-ink">Bạn đã có đủ những thứ sau?</Text>
        <Text className="mt-2 text-sm text-muted">
          Chuẩn bị sẵn để đăng ký trong khoảng 5 phút, không phải bỏ dở giữa chừng.
        </Text>

        <View className="mt-5 overflow-hidden rounded-2xl border border-border bg-surface">
          {REQUIREMENTS.map(({ icon, title, hint }, i) => (
            <View
              key={title}
              className={`flex-row items-start px-4 py-3.5 ${
                i < REQUIREMENTS.length - 1 ? 'border-b border-border' : ''
              }`}
            >
              <View className="mr-3 mt-0.5 w-7 items-center">
                <Icon icon={icon} size="md" tone="primary" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-ink">{title}</Text>
                <Text className="mt-0.5 text-xs text-muted">{hint}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      <StepFooter
        primaryLabel="Tôi đã sẵn sàng"
        onPrimary={onReady}
        secondaryLabel="Chưa đủ"
        onSecondary={onNotReady}
      />
    </>
  );
}
