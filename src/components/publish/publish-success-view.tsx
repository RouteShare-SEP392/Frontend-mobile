import React from 'react';
import { Share, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { PublishSuccessSummary } from '@/components/publish/publish-success-summary';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { Screen } from '@/components/ui/screen';
import { Bell, CircleCheck, Pencil, Share2, Users } from '@/components/ui/solid-icons';
import { formatTripDateTime } from '@/lib/format-date';
import { formatVndRate } from '@/lib/cost-estimate';
import type { LucideIcon } from 'lucide-react-native';

interface PublishSuccessViewProps {
  originLabel?: string;
  destinationLabel?: string;
  departureIso: string | null;
  seatsOffered: number;
  costPerKm: number;
  isInstantBooking: boolean;
  plateNumber?: string;
  onViewTrip: () => void;
  onPublishAnother: () => void;
  onClose: () => void;
}

function NextStep({ icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <View className="flex-row items-start py-2">
      <View className="w-8 h-8 rounded-full bg-primary-soft items-center justify-center mr-3">
        <Icon icon={icon} size="sm" tone="primary" />
      </View>
      <Text className="flex-1 text-sm text-ink leading-5 pt-1.5">{text}</Text>
    </View>
  );
}

export function PublishSuccessView({
  originLabel,
  destinationLabel,
  departureIso,
  seatsOffered,
  costPerKm,
  isInstantBooking,
  plateNumber,
  onViewTrip,
  onPublishAnother,
  onClose,
}: PublishSuccessViewProps) {
  const departureLabel = departureIso ? formatTripDateTime(departureIso) : 'Chưa rõ giờ đi';
  const costPerKmLabel = `${formatVndRate(costPerKm)}/km`;

  const shareTrip = async () => {
    try {
      await Share.share({
        message: `Ghép xe RouteShare: ${originLabel ?? ''} → ${destinationLabel ?? ''}, khởi hành ${departureLabel}. Mở RouteShare và tìm theo lộ trình này để gửi yêu cầu ghép xe.`,
      });
    } catch {
      // Người dùng đóng bảng chia sẻ: không cần báo lỗi.
    }
  };

  return (
    <Screen
      scroll
      background="surface"
      contentClassName="px-5 pb-6"
      header={
        <View className="flex-row px-2 py-1">
          <IconButton icon={X} accessibilityLabel="Đóng" onPress={onClose} />
        </View>
      }
      footer={
        <View className="gap-2.5">
          <Button size="lg" fullWidth onPress={onViewTrip}>
            Xem chi tiết chuyến
          </Button>
          <Button variant="outline" fullWidth onPress={onPublishAnother}>
            Đăng thêm chuyến khác
          </Button>
        </View>
      }
    >
      <View className="items-center mt-2">
        <View className="w-16 h-16 rounded-full bg-primary-soft items-center justify-center">
          <Icon icon={CircleCheck} size="xl" tone="primary" />
        </View>
        <Text className="text-2xl font-bold text-ink text-center mt-4">
          Đăng chuyến thành công!
        </Text>
        <Text className="text-sm text-muted text-center mt-1.5 leading-5">
          Chuyến đi đã hiển thị với hành khách đi cùng lộ trình.
        </Text>
      </View>

      <PublishSuccessSummary
        originLabel={originLabel}
        destinationLabel={destinationLabel}
        departureLabel={departureLabel}
        seatsOffered={seatsOffered}
        costPerKmLabel={costPerKmLabel}
        plateNumber={plateNumber}
      />

      <View className="flex-row mt-3">
        <Button variant="secondary" size="sm" leftIcon={Share2} onPress={() => void shareTrip()}>
          Chia sẻ chuyến
        </Button>
      </View>

      <Text className="text-base font-bold text-ink mt-6 mb-1">Tiếp theo</Text>
      {isInstantBooking ? (
        <NextStep
          icon={Users}
          text="Hành khách phù hợp được xác nhận tự động. Bạn sẽ nhận thông báo khi có người ghép."
        />
      ) : (
        <NextStep
          icon={Bell}
          text="Bạn sẽ nhận thông báo khi có hành khách gửi yêu cầu. Hãy duyệt yêu cầu trong chi tiết chuyến."
        />
      )}
      <NextStep icon={Pencil} text="Bạn có thể sửa hoặc hủy chuyến trong mục Chuyến đi của tôi." />
    </Screen>
  );
}
