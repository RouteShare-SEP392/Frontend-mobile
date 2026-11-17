import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

export function BookingChatLink({ bookingId, label = 'Nhắn tin' }: { bookingId: string; label?: string }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-11 justify-center self-start px-3"
      onPress={() => router.push({ pathname: '/booking-chat', params: { bookingId } })}
    >
      <Text className="font-semibold text-primary">{label}</Text>
    </Pressable>
  );
}
