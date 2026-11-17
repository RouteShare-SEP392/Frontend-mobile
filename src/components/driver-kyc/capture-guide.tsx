import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Camera, CircleAlert, IdCard, ScanLine } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import type { LucideIcon } from 'lucide-react-native';

const TIPS: { icon: LucideIcon; title: string; hint: string }[] = [
  {
    icon: ScanLine,
    title: 'Đủ 4 góc, rõ chữ',
    hint: 'Đặt giấy tờ trên nền sáng, chụp thẳng từ trên xuống.',
  },
  { icon: CircleAlert, title: 'Không loá, không mờ', hint: 'Tránh đèn chiếu thẳng và rung tay.' },
  { icon: IdCard, title: 'Dùng bản gốc', hint: 'Không dùng ảnh chụp màn hình hay bản photo.' },
];

/** ③ How to take a photo that passes review, shown above the photo slots. */
export function CaptureTips() {
  return (
    <View className="rounded-2xl border border-border bg-surface px-4 py-3">
      <Text className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
        Mẹo chụp để duyệt nhanh
      </Text>
      {TIPS.map(({ icon, title, hint }) => (
        <View key={title} className="flex-row items-start py-1.5">
          <View className="mr-3 mt-0.5">
            <Icon icon={icon} size="sm" tone="primary" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-ink">{title}</Text>
            <Text className="text-xs text-muted">{hint}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

/**
 * ③ A full-width, card-shaped photo slot (ID-card proportions). Empty: dashed frame with
 * "Chạm để chụp hoặc chọn ảnh". Filled: the photo with a "Chụp lại" button.
 */
export function DocumentPhotoSlot({
  label,
  uri,
  onPress,
  disabled,
  required = true,
}: {
  label: string;
  uri?: string | null;
  onPress: () => void;
  disabled?: boolean;
  required?: boolean;
}) {
  return (
    <View>
      <Text className="mb-1.5 text-sm font-semibold text-ink">
        {label}
        {required ? (
          <Text className="text-danger"> *</Text>
        ) : (
          <Text className="text-muted"> (tuỳ chọn)</Text>
        )}
      </Text>
      {uri ? (
        <View>
          <Image
            source={{ uri }}
            accessibilityLabel={label}
            style={{ aspectRatio: 1.58 }}
            className="w-full rounded-2xl border border-border bg-surface-muted"
            resizeMode="cover"
          />
          <Pressable
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={`Chụp lại: ${label}`}
            className="absolute bottom-2 right-2 flex-row items-center rounded-full bg-ink/70 px-3 py-1.5"
          >
            <Icon icon={Camera} size="xs" tone="on-primary" />
            <Text className="ml-1.5 text-xs font-semibold text-on-primary">Chụp lại</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          onPress={onPress}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Chụp hoặc chọn ảnh: ${label}`}
          style={{ aspectRatio: 1.58 }}
          className="w-full items-center justify-center rounded-2xl border-2 border-dashed border-primary-border bg-primary-soft active:opacity-80"
        >
          <View className="h-12 w-12 items-center justify-center rounded-full bg-surface">
            <Icon icon={Camera} size="lg" tone="primary" />
          </View>
          <Text className="mt-2 text-sm font-semibold text-primary">
            Chạm để chụp hoặc chọn ảnh
          </Text>
        </Pressable>
      )}
    </View>
  );
}
