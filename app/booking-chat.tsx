import { formatVietnamDisplayDate } from '@/lib/trip-calendar';
import { Check, CircleCheck, CarFront, Ellipsis, RotateCw } from 'lucide-react-native';
import { useHideChat } from '@/hooks/use-hide-chat';
import { useState } from 'react';
import { BookingIncidentAction } from '@/features/booking-chat/booking-incident-action';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Icon } from '@/components/ui/icon';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { colors } from '@/theme/colors';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Avatar, Badge, RecurringBadge } from '@/components/ui/primitives';
import { useAuth } from '@/context/auth.context';
import { CHAT_VIEWABILITY, useBookingChat } from '@/hooks/use-booking-chat';

const MILESTONES: Record<string, string> = {
  BOOKING_CONFIRMED: 'Lượt đặt đã được xác nhận',
  TRIP_STARTED: 'Tài xế đã bắt đầu chuyến đi',
};

export default function BookingChatScreen() {
  const { bookingId, enrollmentId } = useLocalSearchParams<{
    bookingId?: string;
    enrollmentId?: string;
  }>();
  const { user } = useAuth();
  const subjectId = enrollmentId ?? bookingId;
  return (
    <BookingChatContent
      key={`${user?.id}:${subjectId}:${!!enrollmentId}`}
      bookingId={subjectId}
      userId={user?.id}
      enrollment={!!enrollmentId}
    />
  );
}

function BookingChatContent({
  bookingId,
  userId,
  enrollment,
}: {
  bookingId?: string;
  userId?: string;
  enrollment: boolean;
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [confirmHide, setConfirmHide] = useState(false);
  const { hideConversation, hiding, hideError } = useHideChat();
  const {
    page,
    error,
    expired,
    sendClosed,
    messages,
    draft,
    setDraft,
    pending,
    failure,
    sending,
    visibleChanged,
    loadOlder,
    submit,
  } = useBookingChat({ bookingId, userId, enrollment });
  const counterpart = !error && !expired ? page : undefined;
  const { bottom } = useSafeAreaInsets();
  const sendDisabled = sending || !(pending?.text ?? draft.trim());
  const confirmHideConversation = async () => {
    if (counterpart && (await hideConversation(counterpart.conversationId))) {
      router.dismissTo('/(tabs)/messages');
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-surface">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-background"
        style={Platform.OS === 'android' ? { paddingBottom: bottom } : undefined}
      >
        <View onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}>
          <ScreenHeader
            title={counterpart?.counterpartName ?? 'Tin nhắn'}
            leading={
              counterpart && (
                <Avatar
                  name={counterpart.counterpartName}
                  uri={counterpart.counterpartAvatarUrl}
                  size={36}
                />
              )
            }
            right={
              counterpart && (
                <View className="mr-2 flex-row items-center gap-1.5">
                  <View className="flex-row gap-1.5">
                    {typeof counterpart.counterpartIsDriver === 'boolean' && (
                      <View className="justify-center">
                        <Badge
                          label={counterpart.counterpartIsDriver ? 'Tài xế' : 'Hành khách'}
                          tone="neutral"
                          icon={false}
                        />
                      </View>
                    )}
                    {enrollment && (
                      <View className="justify-center">
                        <RecurringBadge />
                      </View>
                    )}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Tùy chọn cuộc trò chuyện"
                    accessibilityState={{ expanded: menuOpen }}
                    className="h-11 w-11 items-center justify-center"
                    onPress={() => {
                      setConfirmHide(false);
                      setMenuOpen((open) => !open);
                    }}
                  >
                    <Ellipsis size={22} color={colors.primary} />
                  </Pressable>
                </View>
              )
            }
            onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          />
        </View>
        {menuOpen && counterpart && bookingId && (
          <View
            className="absolute bottom-0 left-0 right-0 items-end px-4 pt-1"
            style={{ top: headerHeight, zIndex: 10, elevation: 10 }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đóng tùy chọn cuộc trò chuyện"
              className="absolute inset-0"
              onPress={() => {
                if (!hiding) setMenuOpen(false);
              }}
            />
            <View className="w-full max-w-[320px] gap-1 rounded-xl border border-border bg-surface px-3 py-2">
              {confirmHide ? (
                <>
                  <Text className="font-semibold text-ink">Ẩn cuộc trò chuyện với bạn?</Text>
                  <Text className="text-sm text-muted">
                    Bạn sẽ không còn thấy cuộc trò chuyện này, kể cả khi có tin mới. Người kia vẫn
                    xem được tin nhắn.
                  </Text>
                  {hideError && (
                    <Text className="text-danger">Chưa ẩn được. Vui lòng thử lại.</Text>
                  )}
                  <View className="flex-row justify-end gap-4">
                    <Pressable
                      accessibilityRole="button"
                      disabled={hiding}
                      className="min-h-11 justify-center"
                      onPress={() => setConfirmHide(false)}
                    >
                      <Text className="text-ink">Hủy</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      disabled={hiding}
                      className="min-h-11 justify-center"
                      onPress={() => void confirmHideConversation()}
                    >
                      <Text className="font-semibold text-danger">
                        {hiding ? 'Đang ẩn…' : 'Ẩn'}
                      </Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <>
                  <BookingIncidentAction
                    bookingId={bookingId}
                    enrollment={enrollment}
                    label="Báo cáo tin nhắn"
                    listRow
                  />
                  <Pressable
                    accessibilityRole="button"
                    className="min-h-11 justify-center px-3"
                    onPress={() => setConfirmHide(true)}
                  >
                    <Text className="font-semibold text-danger">Ẩn cuộc trò chuyện với tôi</Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        )}
        {error || expired || !bookingId || !userId ? (
          <Text className="p-4">Không xem được cuộc trò chuyện.</Text>
        ) : !page ? (
          <Text className="p-4">Đang tải tin nhắn…</Text>
        ) : (
          <>
            {enrollment ? (
              <View className="mx-4 my-2 gap-1 rounded-xl border border-border bg-surface px-3 py-2">
                <Text className="text-xs font-semibold text-brand-700">Lịch đi định kỳ</Text>
                {page.pickupLabel && page.dropoffLabel && (
                  <Text className="font-semibold text-ink">
                    {page.pickupLabel} → {page.dropoffLabel}
                  </Text>
                )}
                {!!page.approvedWeekdays?.length && (
                  <Text className="text-xs text-muted">
                    {page.approvedWeekdays
                      .map((day) => (day === 0 ? 'Chủ nhật' : `Thứ ${day + 1}`))
                      .join(' · ')}
                  </Text>
                )}
              </View>
            ) : page.departureTime && page.plannedPickupTime ? (
              <Text className="px-4 py-2 text-muted-foreground">
                {`Chuyến ${formatVietnamDisplayDate(page.departureTime)} · Đón lúc ${new Date(
                  page.plannedPickupTime,
                ).toLocaleTimeString('vi-VN', {
                  timeZone: 'Asia/Ho_Chi_Minh',
                  hour: '2-digit',
                  minute: '2-digit',
                })}`}
              </Text>
            ) : null}
            <FlatList
              inverted
              data={messages.slice().reverse()}
              keyExtractor={(item) => item.id}
              viewabilityConfig={CHAT_VIEWABILITY}
              onViewableItemsChanged={visibleChanged}
              onEndReached={() => void loadOlder()}
              renderItem={({ item, index }) =>
                item.milestone ? (
                  <View
                    className="flex-row items-center justify-center gap-2 px-4 py-3"
                    accessible
                    accessibilityLabel={MILESTONES[item.milestone] ?? 'Cập nhật chuyến đi'}
                  >
                    <Icon
                      icon={item.milestone === 'BOOKING_CONFIRMED' ? CircleCheck : CarFront}
                      size="sm"
                      tone="muted"
                    />
                    <Text className="shrink text-center text-muted-foreground">
                      {MILESTONES[item.milestone] ?? ''}
                    </Text>
                  </View>
                ) : (
                  <View
                    className={`mx-3 my-1 max-w-[80%] ${item.senderId === userId ? 'self-end items-end' : 'self-start items-start'}`}
                  >
                    <Text
                      className={`rounded-2xl px-3 py-2.5 ${item.senderId === userId ? 'bg-primary text-on-primary' : 'bg-surface-muted text-ink'}`}
                    >
                      {item.body}
                    </Text>
                    {index === 0 && item.senderId === userId && (
                      <View accessible accessibilityLabel="Đã gửi" className="mt-0.5 pr-1">
                        <Icon icon={Check} size="xs" tone="muted" />
                      </View>
                    )}
                  </View>
                )
              }
            />
            {failure ? <Text className="px-4 text-destructive">{failure}</Text> : null}
            {page.canSend && !sendClosed ? (
              <View
                className="gap-2 border-t border-border bg-surface px-4 pt-3"
                style={{ paddingBottom: Platform.OS === 'android' ? 16 : Math.max(bottom, 12) }}
              >
                <Pressable
                  disabled={!!pending}
                  onPress={() =>
                    setDraft(
                      enrollment ? 'Mình muốn trao đổi về lịch định kỳ.' : 'Tôi đã đến điểm đón',
                    )
                  }
                >
                  <Text className="text-primary">
                    {enrollment ? 'Trao đổi về lịch' : 'Tôi đã đến điểm đón'}
                  </Text>
                </Pressable>
                <View className="flex-row items-center gap-3">
                  <TextInput
                    className="flex-1 rounded-xl border border-border px-3 py-2"
                    placeholder="Nhập tin nhắn"
                    value={pending?.text ?? draft}
                    onChangeText={setDraft}
                    editable={!pending}
                    maxLength={2000}
                    multiline
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      sending ? 'Đang gửi' : pending ? 'Thử gửi lại' : 'Gửi tin nhắn'
                    }
                    accessibilityState={{ disabled: sendDisabled, busy: sending }}
                    disabled={sendDisabled}
                    className="h-11 w-11 items-center justify-center"
                    onPress={() => void submit()}
                  >
                    {sending ? (
                      <ActivityIndicator color={colors.primary} />
                    ) : pending ? (
                      <RotateCw size={20} color={colors.primary} />
                    ) : (
                      <UberGlyph name="send" size={24} tone={sendDisabled ? 'subtle' : 'primary'} />
                    )}
                  </Pressable>
                </View>
              </View>
            ) : (
              <Text className="p-4 text-center">Cuộc trò chuyện đã đóng</Text>
            )}
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
