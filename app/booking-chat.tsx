import { CircleCheck, CarFront } from 'lucide-react-native';
import {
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
import { ScreenHeader } from '@/components/ui/screen-header';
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

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-background"
    >
      <ScreenHeader
        title={!error && !expired && page ? page.counterpartName : 'Tin nhắn'}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
      />
      {error || expired || !bookingId || !userId ? (
        <Text className="p-4">Không xem được cuộc trò chuyện.</Text>
      ) : !page ? (
        <Text className="p-4">Đang tải tin nhắn…</Text>
      ) : (
        <>
          <Text className="px-4 py-2 text-muted-foreground">
            {enrollment
              ? [
                  'Lịch định kỳ',
                  ...(page.approvedWeekdays ?? []).map((day) =>
                    day === 0 ? 'Chủ nhật' : `Thứ ${day + 1}`,
                  ),
                ].join(' · ')
              : page.departureTime && page.plannedPickupTime
                ? `Chuyến ${new Date(page.departureTime).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })} · Đón lúc ${new Date(
                    page.plannedPickupTime,
                  ).toLocaleTimeString('vi-VN', {
                    timeZone: 'Asia/Ho_Chi_Minh',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : null}
          </Text>
          <FlatList
            inverted
            data={messages.slice().reverse()}
            keyExtractor={(item) => item.id}
            viewabilityConfig={CHAT_VIEWABILITY}
            onViewableItemsChanged={visibleChanged}
            onEndReached={() => void loadOlder()}
            renderItem={({ item }) =>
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
                <Text
                  className={`m-2 rounded-xl p-3 ${item.senderId === userId ? 'self-end bg-primary text-on-primary' : 'self-start bg-muted'}`}
                >
                  {item.body}
                </Text>
              )
            }
          />
          {failure ? <Text className="px-4 text-destructive">{failure}</Text> : null}
          {page.canSend && !sendClosed ? (
            <View className="gap-2 p-4">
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
                  disabled={sending || !(pending?.text ?? draft.trim())}
                  onPress={() => void submit()}
                >
                  <Text className="font-semibold text-primary">
                    {sending ? 'Đang gửi' : pending ? 'Thử lại' : 'Gửi'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Text className="p-4 text-center">Cuộc trò chuyện đã đóng</Text>
          )}
        </>
      )}
    </KeyboardAvoidingView>
  );
}
