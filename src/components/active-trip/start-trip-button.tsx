import { vietnamDayKey } from '@/lib/trip-calendar';
import React, { useEffect, useRef } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useMutation } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import { START_TRIP_MUTATION } from '@/graphql/queries/active-trip.queries';
import { useStartTripStatus } from '@/hooks/use-start-trip-status';
import { journeyError } from '@/lib/journey-errors';
export function StartTripButton({
  tripId,
  status,
  departureTime,
  onRefresh,
}: {
  tripId: string;
  status: string;
  departureTime: string;
  onRefresh?: () => Promise<unknown>;
}) {
  const [start, { loading }] = useMutation(START_TRIP_MUTATION);
  const router = useRouter();
  const { now, refresh, syncing, exhausted, canRetry } = useStartTripStatus({
    tripId,
    status,
    departureTime,
    onRefresh,
  });
  const request = useRef({ tripId, started: false });
  useEffect(() => {
    request.current = { tripId, started: false };
  }, [tripId]);
  if (!__DEV__) return null;
  if (status === 'IN_PROGRESS')
    return (
      <Pressable
        accessibilityRole="button"
        className="min-h-11 bg-primary rounded-2xl p-4 m-4"
        onPress={() => router.push({ pathname: '/active-trip', params: { tripId } })}
      >
        <Text className="text-on-primary text-center font-bold">Mở chuyến đang diễn ra</Text>
      </Pressable>
    );
  if (status === 'EXPIRED' || status === 'CANCELLED')
    return (
      <Text className="text-sm text-muted m-4">
        {status === 'EXPIRED' ? 'Chuyến đã hết hạn do chưa khởi hành.' : 'Chuyến đã bị hủy.'}
      </Text>
    );
  if (status !== 'PUBLISHED') return null;
  const departure = Date.parse(departureTime);
  const opensAt = departure - 15 * 60_000,
    closesAt = departure + 15 * 60_000;
  const allowed = now >= opensAt && now < closesAt;
  const overdue = now >= closesAt;
  const openingDate = new Date(opensAt);
  const openingLabel = Number.isFinite(opensAt)
    ? openingDate.toLocaleTimeString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }) +
      (vietnamDayKey(opensAt) === vietnamDayKey(now)
        ? ''
        : ` · ${openingDate.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit' })}`)
    : '';
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: loading || !allowed }}
        disabled={loading || !allowed}
        className={`min-h-11 rounded-2xl p-4 m-4 ${allowed ? 'bg-primary' : 'bg-surface-muted'}`}
        onPress={() =>
          Alert.alert(
            'Bắt đầu chuyến?',
            'Khách đã xác nhận sẽ được thông báo. Chỉ bắt đầu khi bạn sẵn sàng xuất phát.',
            [
              { text: 'Để sau', style: 'cancel' },
              {
                text: 'Bắt đầu',
                onPress: async () => {
                  if (request.current.tripId !== tripId || request.current.started) return;
                  if (
                    Date.now() < opensAt ||
                    Date.now() >= closesAt ||
                    !Number.isFinite(departure)
                  ) {
                    void refresh(true);
                    Alert.alert(
                      'Chưa bắt đầu được',
                      Date.now() >= closesAt
                        ? 'Đã quá hạn bắt đầu chuyến. Vui lòng cập nhật trạng thái chuyến.'
                        : 'Chưa đến thời gian bắt đầu chuyến.',
                    );
                    return;
                  }
                  request.current.started = true;
                  try {
                    await start({ variables: { tripId } });
                    router.push({ pathname: '/active-trip', params: { tripId } });
                  } catch (error) {
                    request.current.started = false;
                    void refresh(true);
                    Alert.alert('Chưa bắt đầu được', journeyError(error));
                  }
                },
              },
            ],
          )
        }
      >
        <Text className={`text-center font-bold ${allowed ? 'text-on-primary' : 'text-muted'}`}>
          {loading
            ? 'Đang bắt đầu…'
            : allowed
              ? 'Bắt đầu chuyến'
              : overdue
                ? 'Đã quá hạn bắt đầu'
                : openingLabel
                  ? `Có thể bắt đầu lúc ${openingLabel}`
                  : 'Không xác định được giờ xuất phát'}
        </Text>
      </Pressable>
      {overdue && (
        <Text className="text-xs text-muted text-center mx-4 mb-2">
          {exhausted
            ? 'Chưa đồng bộ được trạng thái chuyến. Vui lòng cập nhật lại.'
            : 'Đang cập nhật trạng thái chuyến quá hạn.'}
        </Text>
      )}
      {overdue && exhausted && onRefresh && (
        <Pressable
          accessibilityRole="button"
          disabled={!canRetry}
          onPress={() => void refresh(true)}
          className="min-h-11 items-center justify-center mx-4 mb-2 disabled:opacity-40"
        >
          <Text className="text-primary font-semibold">
            {syncing ? 'Đang cập nhật…' : 'Cập nhật trạng thái'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
