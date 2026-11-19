import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/auth.context';
import {
  clearChatBanner,
  subscribeChatBanner,
  type ChatPush,
} from '@/features/booking-chat/chat-notification-state';

export function ChatMessageBanner() {
  const [event, setEvent] = useState<ChatPush | null>(null);
  const router = useRouter();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  useEffect(() => subscribeChatBanner(setEvent), []);
  useEffect(() => {
    if (!event) return;
    const timer = setTimeout(clearChatBanner, 5000);
    return () => clearTimeout(timer);
  }, [event]);
  if (!event || event.recipientId !== user?.id) return null;
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, zIndex: 1000 }}
    >
      <View className="flex-row items-center rounded-xl border border-border bg-surface px-4 shadow-md">
        <Pressable
          accessibilityRole="button"
          className="min-h-12 flex-1 justify-center"
          onPress={() => {
            const target = event.target;
            clearChatBanner();
            router.push({
              pathname: '/booking-chat',
              params:
                target.kind === 'BOOKING' ? { bookingId: target.id } : { enrollmentId: target.id },
            });
          }}
        >
          <Text className="font-semibold text-ink">Bạn có tin nhắn mới</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng thông báo"
          className="min-h-11 justify-center pl-3"
          onPress={clearChatBanner}
        >
          <Text className="text-primary">Đóng</Text>
        </Pressable>
      </View>
    </View>
  );
}
