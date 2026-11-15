import { RecurringWeekdayChips } from '@/components/recurring/recurring-weekday-chips';
import { CircleStop } from 'lucide-react-native';
import { RouteConnector } from '@/components/recurring/route-connector';
import { useState } from 'react';
import { EnrollmentStatusBadge } from '@/components/recurring/enrollment-status-badge';
import { Alert, FlatList, Image, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { RecurringActionFeedback } from '@/components/recurring/recurring-action-feedback';
import { useRecurringAction } from '@/hooks/use-recurring-action';
import { useRecurringPageQuery } from '@/hooks/use-recurring-page-query';
import { useRecurringRefresh } from '@/hooks/use-recurring-refresh';
import {
  DRIVER_RECURRING_ENROLLMENTS,
  APPROVE_RECURRING_ENROLLMENT,
  REJECT_RECURRING_ENROLLMENT,
  STOP_RECURRING_ENROLLMENT,
} from '@/graphql/recurring/recurring-enrollments';
import type { RecurringEnrollment } from '@/types/recurring-enrollment';
import { colors } from '@/theme/colors';

function PassengerAvatar({ item }: { item: RecurringEnrollment }) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const uri = item.passengerAvatarUrl;
  if (uri && uri !== failedUrl) {
    return (
      <Image
        source={{ uri }}
        onError={() => setFailedUrl(uri)}
        className="h-9 w-9 rounded-full bg-brand-50"
      />
    );
  }
  const initials = item.passengerName
    ?.trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
  return (
    <View className="h-9 w-9 items-center justify-center rounded-full bg-brand-50">
      <Text className="text-xs font-bold text-brand-700">{initials || '?'}</Text>
    </View>
  );
}

export function DriverEnrollmentList({
  templateId,
  filter,
  onChanged,
}: {
  templateId: string;
  filter?: 'PENDING_APPROVAL' | 'APPROVED';
  onChanged?: () => void;
}) {
  const q = useRecurringPageQuery<RecurringEnrollment>(
    DRIVER_RECURRING_ENROLLMENTS,
    'driverRecurringEnrollments',
    { templateId },
  );
  const action = useRecurringAction('driver:' + templateId);
  useRecurringRefresh(() => q.refetch());
  const [rejecting, setRejecting] = useState<RecurringEnrollment | null>(null);
  const [reason, setReason] = useState('');
  const choices = {
    approve: {
      title: 'Duyệt đăng ký',
      document: APPROVE_RECURRING_ENROLLMENT,
      field: 'approveRecurringEnrollment',
      message: 'Duyệt phạm vi này cho các chuyến đăng sau.',
    },
    reject: {
      title: 'Từ chối đăng ký',
      document: REJECT_RECURRING_ENROLLMENT,
      field: 'rejectRecurringEnrollment',
      message: 'Khách sẽ nhận được thông báo từ chối.',
    },
    stop: {
      title: 'Dừng đăng ký',
      document: STOP_RECURRING_ENROLLMENT,
      field: 'stopRecurringEnrollment',
      message: 'Các đặt chỗ hiện có của khách vẫn được giữ.',
    },
  };
  function confirm(item: RecurringEnrollment, choice: keyof typeof choices) {
    if (choice === 'reject') {
      setReason('');
      setRejecting(item);
      return;
    }
    const { title, document, field, message } = choices[choice];
    const dates = item.retainedUpcomingDates ?? [];
    const retained = dates.map((date) => date.split('-').reverse().join('/')).join(', ');
    const confirmation =
      choice === 'stop' && dates.length
        ? `Các đặt chỗ định kỳ đã tạo vẫn được giữ: ${retained}.`
        : message;
    Alert.alert(title, confirmation, [
      { text: 'Quay lại', style: 'cancel' },
      {
        text: 'Xác nhận',
        onPress: () =>
          void action
            .run(document, field, {
              enrollmentId: item.id,
              expectedVersion: item.version,
            })
            .then((result) => {
              if (result) {
                onChanged?.();
                return q.refetch().catch(() => {});
              }
            }),
      },
    ]);
  }
  return (
    <>
      <FlatList
        data={(q.page?.items ?? []).filter(
          (item) =>
            !filter ||
            item.status === filter ||
            (filter === 'PENDING_APPROVAL' && item.status === 'APPROVED' && !!item.pendingWeekdays),
        )}
        scrollEnabled={filter !== 'APPROVED'}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshing={q.loading}
        onRefresh={() => void q.refetch().catch(() => {})}
        ListHeaderComponent={
          <RecurringActionFeedback
            {...action}
            onRetry={async () => {
              if (await action.retry()) {
                onChanged?.();
                await q.refetch().catch(() => {});
              }
            }}
          />
        }
        ListEmptyComponent={
          <Text>
            {q.loading
              ? 'Đang tải…'
              : q.error
                ? 'Không tải được danh sách. Kéo xuống để thử lại.'
                : filter === 'APPROVED'
                  ? 'Chưa có khách được duyệt.'
                  : filter === 'PENDING_APPROVAL'
                    ? 'Không có yêu cầu chờ duyệt trong danh sách này.'
                    : 'Chưa có khách đăng ký.'}
          </Text>
        }
        renderItem={({ item }) => (
          <View className="gap-2 rounded-2xl border border-gray-100 bg-surface p-3">
            <View className="flex-row items-start justify-between gap-2">
              <View className="flex-1 flex-row items-center gap-2">
                <PassengerAvatar item={item} />
                <Text className="flex-1 font-bold text-ink">{item.passengerName || 'Khách'}</Text>
              </View>
              {item.status === 'PENDING_APPROVAL' ? (
                <Text className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
                  Chờ duyệt
                </Text>
              ) : item.status === 'APPROVED' || item.status === 'NEEDS_CONSENT' ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Dừng đăng ký định kỳ"
                  disabled={action.busy || action.uncertain}
                  className="h-11 w-11 items-center justify-center"
                  onPress={() => confirm(item, 'stop')}
                >
                  <CircleStop size={20} color={colors.dangerStrong} />
                </Pressable>
              ) : (
                <EnrollmentStatusBadge enrollment={item} />
              )}
            </View>
            <View>
              {[
                { label: 'Đón', place: item.scope.pickupLabel },
                { label: 'Trả', place: item.scope.dropoffLabel },
              ].map(({ label, place }, index) => (
                <View key={label} className="flex-row items-start gap-2">
                  <View className="w-16">
                    {index === 0 ? (
                      <>
                        <Text className="font-bold text-ink">{item.scope.pickupWindowStart}</Text>
                        {item.scope.pickupWindowEnd !== item.scope.pickupWindowStart && (
                          <Text className="text-xs text-muted">
                            đến {item.scope.pickupWindowEnd}
                          </Text>
                        )}
                      </>
                    ) : item.nextBookedDropoffAt ? (
                      <>
                        <Text className="font-bold text-ink">
                          {new Date(item.nextBookedDropoffAt).toLocaleTimeString('vi-VN', {
                            timeZone: 'Asia/Ho_Chi_Minh',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>
                        <Text className="text-xs text-muted">
                          {new Date(item.nextBookedDropoffAt).toLocaleDateString('vi-VN', {
                            timeZone: 'Asia/Ho_Chi_Minh',
                            day: '2-digit',
                            month: '2-digit',
                          })}
                        </Text>
                      </>
                    ) : null}
                  </View>
                  <RouteConnector continues={index === 0} />
                  <View className={index === 0 ? 'flex-1 pb-2' : 'flex-1'}>
                    <Text className="text-xs text-muted">
                      {index === 1 && item.nextBookedDropoffAt ? 'Trả dự kiến' : label}
                    </Text>
                    <Text className="font-semibold text-ink">{place}</Text>
                  </View>
                </View>
              ))}
            </View>
            <RecurringWeekdayChips weekdays={item.scope.weekdays} />
            {item.pendingWeekdays && item.status === 'APPROVED' && (
              <View>
                <Text>Yêu cầu đổi sang</Text>
                <RecurringWeekdayChips weekdays={item.pendingWeekdays} />
              </View>
            )}
            <View className="flex-row items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2">
              <Text className="flex-1 text-xs text-muted">
                {item.mode === 'AUTO_BOOK' ? 'Tự động đặt chỗ' : 'Nhắc tôi xác nhận'} ·{' '}
                {item.scope.seatsBooked} chỗ
              </Text>
              <Text className="shrink-0 text-right text-xs font-semibold text-ink">
                Tối đa {Number(item.scope.maxCostPerKm).toLocaleString('vi-VN')} đ/km
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {(item.status === 'PENDING_APPROVAL' ||
              (item.status === 'APPROVED' && item.pendingWeekdays)
                ? (['approve', 'reject'] as const)
                : []
              ).map((choice) => (
                <Pressable
                  key={choice}
                  accessibilityRole="button"
                  disabled={action.busy || action.uncertain}
                  className={`min-h-11 flex-1 items-center justify-center rounded-xl px-3 ${choice === 'approve' ? 'bg-brand-50' : 'bg-red-50'}`}
                  onPress={() => confirm(item, choice)}
                >
                  <Text
                    className={
                      choice === 'approve'
                        ? 'font-semibold text-brand-700'
                        : 'font-semibold text-red-700'
                    }
                  >
                    {choice === 'approve' ? 'Duyệt' : 'Từ chối'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        ListFooterComponent={
          <View>
            {q.moreError && <Text>{q.moreError}</Text>}
            {q.page?.hasNextPage && (
              <Pressable
                accessibilityRole="button"
                disabled={q.loadingMore}
                className="min-h-11 p-3"
                onPress={() => void q.loadMore()}
              >
                <Text>Tải thêm khách</Text>
              </Pressable>
            )}
          </View>
        }
      />
      <Modal
        visible={Boolean(rejecting)}
        transparent
        animationType="fade"
        onRequestClose={() => setRejecting(null)}
      >
        <View className="flex-1 justify-center bg-ink/40 p-5">
          <View accessibilityViewIsModal className="gap-3 rounded-2xl bg-surface p-4">
            <Text className="text-lg font-bold text-ink">Từ chối đăng ký</Text>
            <TextInput
              accessibilityLabel="Lý do (không bắt buộc)"
              placeholder="Lý do (không bắt buộc)"
              value={reason}
              onChangeText={setReason}
              maxLength={200}
              multiline
              className="min-h-16 rounded-xl border border-gray-200 p-3 text-ink"
            />
            <View className="flex-row gap-2">
              <Pressable
                accessibilityRole="button"
                onPress={() => setRejecting(null)}
                className="min-h-11 flex-1 items-center justify-center rounded-xl bg-canvas"
              >
                <Text className="font-semibold text-ink">Quay lại</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={action.busy || action.uncertain}
                className="min-h-11 flex-1 items-center justify-center rounded-xl bg-red-50"
                onPress={() => {
                  if (!rejecting) return;
                  const explanation = reason.trim();
                  const input = {
                    enrollmentId: rejecting.id,
                    expectedVersion: rejecting.version,
                    ...(explanation ? { explanation } : {}),
                  };
                  setRejecting(null);
                  void action
                    .run(REJECT_RECURRING_ENROLLMENT, 'rejectRecurringEnrollment', input)
                    .then((result) => {
                      if (result) {
                        onChanged?.();
                        return q.refetch().catch(() => {});
                      }
                    });
                }}
              >
                <Text className="font-semibold text-red-700">Từ chối</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
