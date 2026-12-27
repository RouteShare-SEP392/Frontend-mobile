import { notificationBody, notificationDate, notificationTime } from '@/lib/notification-inbox';
import { isDocumentReviewNotice } from '@/lib/document-review-notice';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, ArrowUpRight } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

import type { InboxItem } from '@/types/notification-inbox';

interface Props {
  item: InboxItem | null;
  /** When the user opened this notification (ms epoch). */
  openedAt: number;
  onClose: () => void;
  onOpenSubject: () => void;
  readError: string | null;
  onRetryRead: () => void;
}
export function NotificationDetail({
  item,
  openedAt,
  onClose,
  onOpenSubject,
  readError,
  onRetryRead,
}: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={!!item} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-ink/40">
        <Pressable
          className="absolute inset-0"
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Đóng thông báo"
        />
        <View
          accessibilityViewIsModal
          className="rounded-t-3xl bg-surface px-5 pt-3"
          style={{ maxHeight: '85%', paddingBottom: Math.max(20, insets.bottom) }}
        >
          <View className="w-10 h-1 rounded-full bg-border-strong self-center mb-2" />
          <View className="flex-row items-center justify-between">
            <Text className="text-xs font-semibold text-muted uppercase tracking-wider">
              Chi tiết thông báo
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              className="w-11 h-11 items-center justify-center"
            >
              <Icon icon={X} size="lg" tone="muted" />
            </Pressable>
          </View>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            <Text className="text-xl font-bold text-ink leading-7 mt-2">{item?.title}</Text>
            <Text className="text-xs text-muted mt-2 mb-5">
              Nhận lúc {item && notificationTime(item.createdAt)},{' '}
              {item && notificationDate(item.createdAt)}
            </Text>
            {item?.expiresAt && Date.parse(item.expiresAt) <= openedAt && (
              <Text className="mb-2 font-semibold text-amber-800">Lời nhắc đã hết hạn</Text>
            )}
            <Text className="text-base text-ink leading-6">
              {notificationBody(item?.body ?? '')}
            </Text>
            {readError && (
              <Pressable
                onPress={onRetryRead}
                accessibilityRole="button"
                className="min-h-11 bg-warning-soft rounded-xl p-3 mt-5"
              >
                <Text className="text-warning-text text-sm">{readError} Chạm để thử lại.</Text>
              </Pressable>
            )}
          </ScrollView>
          {(item?.notificationType?.startsWith('wallet.') ||
            isDocumentReviewNotice(item?.notificationType) ||
            item?.supportCaseId ||
            item?.bookingId ||
            item?.tripId ||
            item?.recurringManagementId ||
            item?.recurringTemplateId ||
            item?.recurringEnrollmentId) && (
            <Pressable
              onPress={onOpenSubject}
              accessibilityRole="button"
              className="bg-primary rounded-xl min-h-12 flex-row items-center justify-center gap-2 px-4 py-3"
            >
              <Text className="font-bold text-on-primary">
                {item?.notificationType?.startsWith('wallet.') &&
                (!item.bookingId || item.notificationType === 'wallet.booking_settled')
                  ? 'Xem ví'
                  : item?.notificationType === 'conduct.passenger' ||
                      item?.notificationType === 'conduct.driver'
                    ? 'Xem lịch sử vi phạm'
                    : isDocumentReviewNotice(item?.notificationType)
                      ? 'Xem hồ sơ tài xế'
                      : item?.supportCaseId
                        ? 'Xem yêu cầu'
                        : item?.recurringEnrollmentId
                          ? 'Xem đăng ký định kỳ'
                          : item?.recurringManagementId || item?.recurringTemplateId
                            ? 'Xem lịch mới nhất'
                            : item?.bookingId
                              ? 'Xem đặt chỗ'
                              : 'Xem chuyến đi'}
              </Text>
              <Icon icon={ArrowUpRight} size="md" tone="on-primary" />
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}
