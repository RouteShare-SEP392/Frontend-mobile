import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useApolloClient } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { BOARDING_CODE_QUERY } from '@/graphql/mutations/journey.mutations';
import {
  boardingCacheEpoch,
  cachedBoardingCode,
  saveBoardingCode,
} from '@/lib/boarding-code-cache';
export function PassengerBoardingCode({ bookingId }: { bookingId: string }) {
  const client = useApolloClient();
  const { user } = useAuth();
  const [state, setState] = useState<{ code?: string; loading: boolean; offline: boolean }>({
    loading: true,
    offline: false,
  });
  const [revision, setRevision] = useState(0);
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let stopped = false;
    const generation = boardingCacheEpoch(userId);
    void (async () => {
      const cached = await cachedBoardingCode(userId, bookingId);
      if (stopped) return;
      if (cached) setState({ code: cached, loading: true, offline: false });
      try {
        const { data } = await client.query<{ boardingCode: string }>({
          query: BOARDING_CODE_QUERY,
          variables: { bookingId },
          fetchPolicy: 'no-cache',
        });
        if (stopped) return;
        if (data?.boardingCode) {
          await saveBoardingCode(userId, bookingId, data.boardingCode, generation);
          if (!stopped) setState({ code: data.boardingCode, loading: false, offline: false });
        }
      } catch {
        if (!stopped) setState({ code: cached ?? undefined, loading: false, offline: true });
      }
    })();
    return () => {
      stopped = true;
    };
  }, [userId, bookingId, revision, client]);
  return (
    <View className="bg-white rounded-2xl border border-gray-100 p-4 mt-4">
      <Text className="font-bold text-ink">Mã xác nhận đón</Text>
      <Text className="text-3xl font-bold tracking-widest text-brand-700 my-2">
        {state.code ?? '— — — —'}
      </Text>
      <Text className="text-muted text-xs">
        Chỉ cung cấp mã khi bạn lên đúng xe. Mã dùng cho toàn bộ đặt chỗ.
      </Text>
      {state.offline && (
        <Text className="text-amber-900 mt-2">
          {state.code
            ? 'Đang hiển thị mã đã lưu. Nếu mã không còn đúng, kết nối lại để làm mới.'
            : 'Chưa lấy được mã. Kiểm tra kết nối rồi thử lại.'}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={state.loading}
        onPress={() => setRevision((v) => v + 1)}
        className="min-h-11 justify-center mt-1"
      >
        {state.loading ? (
          <ActivityIndicator />
        ) : (
          <Text className="font-semibold text-brand-700">Làm mới mã</Text>
        )}
      </Pressable>
    </View>
  );
}
