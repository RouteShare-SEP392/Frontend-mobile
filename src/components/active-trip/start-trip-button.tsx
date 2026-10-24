import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { useMutation } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import { START_TRIP_MUTATION } from '@/graphql/queries/active-trip.queries';
export function StartTripButton({
  tripId,
  status,
  departureTime,
}: {
  tripId: string;
  status: string;
  departureTime: string;
}) {
  const [start, { loading }] = useMutation(START_TRIP_MUTATION);
  const router = useRouter();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(timer);
  }, []);
  if (!__DEV__) return null;
  if (status === 'IN_PROGRESS')
    return (
      <Pressable
        accessibilityRole="button"
        className="min-h-11 bg-brand-700 rounded-2xl p-4 m-4"
        onPress={() => router.push({ pathname: '/active-trip', params: { tripId } })}
      >
        <Text className="text-white text-center font-bold">Mở chuyến đang diễn ra</Text>
      </Pressable>
    );
  if (status !== 'PUBLISHED') return null;
  const delta = now - Date.parse(departureTime),
    allowed = delta >= -900000 && delta < 900000;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: loading || !allowed }}
      disabled={loading || !allowed}
      className={`min-h-11 rounded-2xl p-4 m-4 ${allowed ? 'bg-brand-700' : 'bg-gray-200'}`}
      onPress={() =>
        Alert.alert(
          'Bắt đầu chuyến?',
          'Khách đã xác nhận sẽ được thông báo. Đây là bản kiểm thử, chưa có thao tác kết thúc chuyến.',
          [
            { text: 'Để sau', style: 'cancel' },
            {
              text: 'Bắt đầu',
              onPress: async () => {
                try {
                  await start({ variables: { tripId } });
                  router.push({ pathname: '/active-trip', params: { tripId } });
                } catch {
                  Alert.alert(
                    'Chưa bắt đầu được',
                    'Kiểm tra kết nối, trạng thái chuyến và cửa sổ thời gian bắt đầu.',
                  );
                }
              },
            },
          ],
        )
      }
    >
      <Text className={`text-center font-bold ${allowed ? 'text-white' : 'text-gray-600'}`}>
        {loading
          ? 'Đang bắt đầu…'
          : allowed
            ? 'Bắt đầu chuyến (kiểm thử)'
            : 'Bắt đầu từ trước giờ xuất phát 15 phút'}
      </Text>
    </Pressable>
  );
}
