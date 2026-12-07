import React, { useEffect, useState } from 'react';
import { Info } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { ActivityIndicator, AppState, Pressable, Text, View } from 'react-native';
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
  const [showHelp, setShowHelp] = useState(false);
  useEffect(() => {
    const listener = AppState.addEventListener('change', (status) => {
      if (status === 'active') setRevision((current) => current + 1);
    });
    return () => listener.remove();
  }, []);
  useEffect(() => {
    if (!userId) return;
    let stopped = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const generation = boardingCacheEpoch(userId);
    void (async () => {
      const cached = await cachedBoardingCode(userId, bookingId);
      if (stopped) return;
      if (cached) setState({ code: cached, loading: true, offline: false });
      const loadCode = async (allowRetry: boolean) => {
        try {
          const { data } = await client.query<{ boardingCode: string }>({
            query: BOARDING_CODE_QUERY,
            variables: { bookingId },
            fetchPolicy: 'no-cache',
          });
          if (stopped) return;
          if (!data?.boardingCode) {
            setState({ code: cached ?? undefined, loading: false, offline: true });
            return;
          }
          await saveBoardingCode(userId, bookingId, data.boardingCode, generation);
          if (!stopped) setState({ code: data.boardingCode, loading: false, offline: false });
        } catch {
          if (stopped) return;
          setState({ code: cached ?? undefined, loading: false, offline: true });
          if (allowRetry && AppState.currentState === 'active') {
            retryTimer = setTimeout(() => {
              if (AppState.currentState === 'active') void loadCode(false);
            }, 3000);
          }
        }
      };
      await loadCode(true);
    })();
    return () => {
      stopped = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [userId, bookingId, revision, client]);
  return (
    <View className="bg-surface rounded-2xl border border-border p-4 mt-4">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 font-bold text-ink">Mã xác nhận đón</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cách dùng mã xác nhận đón"
          accessibilityState={{ expanded: showHelp }}
          onPress={() => setShowHelp(!showHelp)}
          className="h-12 w-12 items-center justify-center"
        >
          <Icon icon={Info} size="sm" tone="muted" />
        </Pressable>
      </View>
      <Text className="text-3xl font-bold text-center tracking-widest text-primary mb-2">
        {state.code ?? '— — — —'}
      </Text>
      {showHelp && (
        <Text className="text-muted text-xs">
          Chỉ cung cấp mã khi bạn lên đúng xe. Mã dùng cho toàn bộ đặt chỗ.
        </Text>
      )}
      {state.offline && (
        <Text className="text-warning-text mt-2">
          {state.code
            ? 'Đang hiển thị mã đã lưu. Mã cập nhật khi ứng dụng đồng bộ lại.'
            : 'Chưa lấy được mã xác nhận. Kiểm tra kết nối mạng.'}
        </Text>
      )}
      {state.loading && !state.code && <ActivityIndicator className="mt-2 self-start" />}
    </View>
  );
}
